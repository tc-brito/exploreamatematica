import { revolutionModel } from './geometry-motion.js';
import { appearance, faceColor, featureEdges } from './geometry-appearance.js';
import { model, sanitizeStudio, SHAPES } from './geometry-workbench-model.js';
import { solidScene, SOLID_NAMES, sanitizeGeometry } from './geometry-model.js';

export const AR_UNIT_METERS = .05;
export function arSolid(geometry) {
  const studio = geometry.studio;
  const style=appearance(studio||geometry);
  if (studio && studio.tool !== 'legacy') {
    let s = sanitizeStudio(studio);
    if(s.tool==='cavalieri') s={...s,shape:s.cavalieri==='cone'?'cilindro':'prisma',frustum:false};
    if(s.tool==='nested') {
      const R=s.a;
      const inner=s.nested==='sphereCube'?{shape:'esfera',a:R}:s.nested==='coneCylinder'?{shape:'cone'}:{shape:'cilindro',a:R*Math.sqrt(1-s.nestedRatio**2),h:2*R*s.nestedRatio};
      const outer=s.nested==='sphereCube'?{shape:'cubo',a:2*R}:s.nested==='coneCylinder'?{shape:'cilindro'}:{shape:'esfera',a:R};
      const inside={...s,...inner,frustum:false},outside={...s,...outer,frustum:false};
      const name=s.nested==='sphereCube'?'Esfera inscrita e cubo circunscrito':s.nested==='coneCylinder'?'Cone inscrito e cilindro circunscrito':'Cilindro inscrito e esfera circunscrita';
      const components=[{faces:model(outside).faces,outer:true,shape:outside.shape,radius:outside.a},{faces:model(inside).faces,outer:false,shape:inside.shape,radius:inside.a}];
      return {faces:components.flatMap(c=>c.faces.map(f=>({...f,arOuter:c.outer}))),components,name,appearance:style};
    }
    if(s.tool==='revolution'&&s.motion==='revolve'){const faces=revolutionModel(s).faces;if(!faces.length)throw Error('A figura está plana. Aumente o ângulo de giro para abrir o sólido em AR.');return{appearance:style,faces,name:'Revolução · '+SHAPES[s.shape]+' · '+Math.round(s.revolutionAngle)+'°'};}
    return { appearance:style,roundSphere:s.shape==='esfera',faces: model(s).faces, name: (s.frustum && ['cone','piramide','regularPyramid'].includes(s.shape) ? 'Tronco de ' : '') + SHAPES[s.shape] };
  }
  const s = sanitizeGeometry(geometry);
  // AR is the solid itself; the unfolding/camera and drawing annotations stay in the lab.
  s.view = 'solid';
  return { appearance:style,roundSphere:s.type==='esfera'&&s.part==='whole',faces: solidScene(s).faces.map(f=>({...f,group:f.points.every(p=>Math.abs(p[1]-f.points[0][1])<1e-7)?'base':'lateral'})), name: (s.frustum ? 'Tronco de ' : '') + SOLID_NAMES[s.type] };
}
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const center=points=>points.reduce((a,p)=>a.map((v,i)=>v+p[i]/points.length),[0,0,0]);
const colors=[[.33,.58,.43,1],[.35,.54,.68,1],[.63,.46,.28,1],[.55,.43,.68,1],[.3,.57,.54,1],[.62,.65,.35,1]];

// A standalone glTF 2.0 binary, with no external buffers or textures. Coordinates are metres.
export function solidGLB({faces,name,appearance:style,roundSphere=false,components}) {
  const all=faces.flatMap(f=>f.points);
  if (!all.length || all.some(p=>p.length!==3||p.some(v=>!Number.isFinite(v)))) throw Error('O sólido não tem uma geometria válida para AR.');
  const c=center(all),floor=Math.min(...all.map(p=>p[1])),positions=[],normals=[],vertexColors=[],ranges=[];
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  faces.forEach((f,fi)=>{
    const faceCenter=center(f.points),color=f.group==='base'?colors[0]:colors[(fi+1)%colors.length],start=positions.length/3;
    for(let i=1;i<f.points.length-1;i++) {
      let tri=[f.points[0],f.points[i],f.points[i+1]],n=cross(sub(tri[1],tri[0]),sub(tri[2],tri[0]));
      let length=Math.hypot(...n);if(length<1e-10)continue;
      if(dot(n,sub(faceCenter,c))<0){tri=[tri[0],tri[2],tri[1]];n=n.map(v=>-v);}
      n=n.map(v=>v/length);
      for(const p of tri){const q=[(p[0]-c[0])*AR_UNIT_METERS,(p[1]-floor)*AR_UNIT_METERS,(p[2]-c[2])*AR_UNIT_METERS];positions.push(...q);normals.push(...n);vertexColors.push(...color);q.forEach((v,j)=>{min[j]=Math.min(min[j],v);max[j]=Math.max(max[j],v);});}
    }
    if(positions.length/3>start){const pts=positions.slice(start*3),lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let j=0;j<pts.length;j++){const k=j%3;lo[k]=Math.min(lo[k],pts[j]);hi[k]=Math.max(hi[k],pts[j]);}ranges.push({start,count:positions.length/3-start,color:style?(f.arOuter?'#619bc6':faceColor(f,fi,style)):null,alpha:f.arOuter?Math.min(.2,1-(style?.transparency||0)/100):1-(style?.transparency||0)/100,min:lo,max:hi});}
  });
  if(!positions.length)throw Error('O sólido não tem superfície para AR.');
  const buffers=[positions,normals,vertexColors].map(a=>new Float32Array(a));
  let offset=0;const views=buffers.map(a=>{const b={buffer:0,byteOffset:offset,byteLength:a.byteLength,target:34962};offset+=a.byteLength;return b;});
  const json={asset:{version:'2.0',generator:'Explore a Matemática'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name}],meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,COLOR_0:2},material:0,mode:4}]}],materials:[{name:'Faces do sólido',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.8}}],buffers:[{byteLength:offset}],bufferViews:views,accessors:[{bufferView:0,componentType:5126,count:positions.length/3,type:'VEC3',min,max},{bufferView:1,componentType:5126,count:positions.length/3,type:'VEC3'},{bufferView:2,componentType:5126,count:positions.length/3,type:'VEC4'}]};
  if(style){
    const materialMap=new Map();json.materials=[];json.meshes[0].primitives=[];
    const linear=x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
    for(const r of ranges){
      const materialKey=r.color+':'+r.alpha;
      if(!materialMap.has(materialKey)){const rgb=[1,3,5].map(i=>linear(parseInt(r.color.slice(i,i+2),16)/255));materialMap.set(materialKey,json.materials.length);json.materials.push({name:r.color,doubleSided:true,alphaMode:r.alpha<1?'BLEND':'OPAQUE',pbrMetallicRoughness:{baseColorFactor:[...rgb,r.alpha],metallicFactor:0,roughnessFactor:.8}});}
      const a=json.accessors.length;json.accessors.push({bufferView:0,byteOffset:r.start*12,componentType:5126,count:r.count,type:'VEC3',min:r.min,max:r.max},{bufferView:1,byteOffset:r.start*12,componentType:5126,count:r.count,type:'VEC3'});json.meshes[0].primitives.push({attributes:{POSITION:a,NORMAL:a+1},material:materialMap.get(materialKey),mode:4});
    }
    if(style.edges){
      let edges=components?components.flatMap(c=>featureEdges(c.faces)):featureEdges(faces);
      if(roundSphere){const radius=(Math.max(...all.map(p=>p[0]))-Math.min(...all.map(p=>p[0])))/2;edges=[];for(const axis of ['xy','xz'])for(let i=0;i<96;i++){const at=t=>{const a=t*Math.PI*2/96;return axis==='xy'?[radius*Math.cos(a),radius*Math.sin(a),0]:[radius*Math.cos(a),0,radius*Math.sin(a)];};edges.push([at(i),at(i+1)]);}}
      if(components)for(const component of components.filter(c=>c.shape==='esfera'))for(const plane of ['xy','xz'])for(let i=0;i<96;i++){const at=t=>{const angle=t*Math.PI*2/96,r=component.radius;return plane==='xy'?[r*Math.cos(angle),r*Math.sin(angle),0]:[r*Math.cos(angle),0,r*Math.sin(angle)];};edges.push([at(i),at(i+1)]);}
      const ep=[],en=[],extent=Math.max(...max.map((v,i)=>v-min[i])),radius=extent*.0045/AR_UNIT_METERS;
      const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
      const convert=p=>[(p[0]-c[0])*AR_UNIT_METERS,(p[1]-floor)*AR_UNIT_METERS,(p[2]-c[2])*AR_UNIT_METERS];
      for(const [p,q] of edges){const axis=unit(sub(q,p)),u=unit(cross(axis,Math.abs(axis[1])<.9?[0,1,0]:[1,0,0])),v=cross(axis,u);
        const radial=i=>u.map((x,k)=>x*Math.cos(i*Math.PI/4)+v[k]*Math.sin(i*Math.PI/4));
        for(let i=0;i<8;i++){const n=radial(i),m=radial(i+1),at=(p,n)=>p.map((x,k)=>x+radius*n[k]);for(const [pt,nor] of [[at(p,n),n],[at(q,n),n],[at(q,m),m],[at(p,n),n],[at(q,m),m],[at(p,m),m]]){ep.push(...convert(pt));en.push(...nor);}}
      }
      if(ep.length){const viewStart=json.bufferViews.length;for(const array of [ep,en]){const b=new Float32Array(array);buffers.push(b);json.bufferViews.push({buffer:0,byteOffset:offset,byteLength:b.byteLength,target:34962});offset+=b.byteLength;}
        const a=json.accessors.length;const pmin=[0,1,2].map(k=>Math.min(...ep.filter((_,i)=>i%3===k))),pmax=[0,1,2].map(k=>Math.max(...ep.filter((_,i)=>i%3===k)));
        json.accessors.push({bufferView:viewStart,componentType:5126,count:ep.length/3,type:'VEC3',min:pmin,max:pmax},{bufferView:viewStart+1,componentType:5126,count:ep.length/3,type:'VEC3'});const material=json.materials.length;json.materials.push({name:roundSphere?'Linhas de referência':'Arestas',doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[.012,.025,.02,1],metallicFactor:0,roughnessFactor:1}});json.meshes[0].primitives.push({attributes:{POSITION:a,NORMAL:a+1},material,mode:4});json.buffers[0].byteLength=offset;
      }
    }
  }
  const encoded=new TextEncoder().encode(JSON.stringify(json)),jsonSize=Math.ceil(encoded.length/4)*4,total=12+8+jsonSize+8+offset,out=new Uint8Array(total),view=new DataView(out.buffer);
  view.setUint32(0,0x46546c67,true);view.setUint32(4,2,true);view.setUint32(8,total,true);view.setUint32(12,jsonSize,true);view.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+jsonSize);out.set(encoded,20);let at=20+jsonSize;view.setUint32(at,offset,true);view.setUint32(at+4,0x004e4942,true);at+=8;for(const b of buffers){out.set(new Uint8Array(b.buffer),at);at+=b.byteLength;}return out;
}
