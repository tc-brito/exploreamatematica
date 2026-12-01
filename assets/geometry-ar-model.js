import { model, sanitizeStudio, SHAPES } from './geometry-workbench-model.js';
import { solidScene, SOLID_NAMES, sanitizeGeometry } from './geometry-model.js';

export const AR_UNIT_METERS = .05;
export function arSolid(geometry) {
  const studio = geometry.studio;
  if (studio && studio.tool !== 'legacy') {
    let s = sanitizeStudio(studio);
    if(s.tool==='cavalieri') s={...s,shape:s.cavalieri==='cone'?'cilindro':'prisma',frustum:false};
    if(s.tool==='nested') {
      const R=s.a;
      const inner=s.nested==='sphereCube'?{shape:'esfera',a:R}:s.nested==='coneCylinder'?{shape:'cone'}:{shape:'cilindro',a:R*Math.sqrt(1-s.nestedRatio**2),h:2*R*s.nestedRatio};
      s={...s,...inner,frustum:false};
      const name=s.nested==='sphereCube'?'Esfera inscrita no cubo':s.nested==='coneCylinder'?'Cone inscrito no cilindro':'Cilindro inscrito na esfera';
      return {faces:model(s).faces,name};
    }
    return { faces: model(s).faces, name: (s.frustum && ['cone','piramide','regularPyramid'].includes(s.shape) ? 'Tronco de ' : '') + SHAPES[s.shape] };
  }
  const s = sanitizeGeometry(geometry);
  // AR is the solid itself; the unfolding/camera and drawing annotations stay in the lab.
  s.view = 'solid';
  return { faces: solidScene(s).faces, name: (s.frustum ? 'Tronco de ' : '') + SOLID_NAMES[s.type] };
}
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const center=points=>points.reduce((a,p)=>a.map((v,i)=>v+p[i]/points.length),[0,0,0]);
const colors=[[.33,.58,.43,1],[.35,.54,.68,1],[.63,.46,.28,1],[.55,.43,.68,1],[.3,.57,.54,1],[.62,.65,.35,1]];

// A standalone glTF 2.0 binary, with no external buffers or textures. Coordinates are metres.
export function solidGLB({faces,name}) {
  const all=faces.flatMap(f=>f.points);
  if (!all.length || all.some(p=>p.length!==3||p.some(v=>!Number.isFinite(v)))) throw Error('O sólido não tem uma geometria válida para AR.');
  const c=center(all),floor=Math.min(...all.map(p=>p[1])),positions=[],normals=[],vertexColors=[];
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  faces.forEach((f,fi)=>{
    const faceCenter=center(f.points),color=f.group==='base'?colors[0]:colors[(fi+1)%colors.length];
    for(let i=1;i<f.points.length-1;i++) {
      let tri=[f.points[0],f.points[i],f.points[i+1]],n=cross(sub(tri[1],tri[0]),sub(tri[2],tri[0]));
      let length=Math.hypot(...n);if(length<1e-10)continue;
      if(dot(n,sub(faceCenter,c))<0){tri=[tri[0],tri[2],tri[1]];n=n.map(v=>-v);}
      n=n.map(v=>v/length);
      for(const p of tri){const q=[(p[0]-c[0])*AR_UNIT_METERS,(p[1]-floor)*AR_UNIT_METERS,(p[2]-c[2])*AR_UNIT_METERS];positions.push(...q);normals.push(...n);vertexColors.push(...color);q.forEach((v,j)=>{min[j]=Math.min(min[j],v);max[j]=Math.max(max[j],v);});}
    }
  });
  if(!positions.length)throw Error('O sólido não tem superfície para AR.');
  const buffers=[positions,normals,vertexColors].map(a=>new Float32Array(a));
  let offset=0;const views=buffers.map(a=>{const b={buffer:0,byteOffset:offset,byteLength:a.byteLength,target:34962};offset+=a.byteLength;return b;});
  const json={asset:{version:'2.0',generator:'Explore a Matemática'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name}],meshes:[{primitives:[{attributes:{POSITION:0,NORMAL:1,COLOR_0:2},material:0,mode:4}]}],materials:[{name:'Faces do sólido',doubleSided:true,pbrMetallicRoughness:{metallicFactor:0,roughnessFactor:.8}}],buffers:[{byteLength:offset}],bufferViews:views,accessors:[{bufferView:0,componentType:5126,count:positions.length/3,type:'VEC3',min,max},{bufferView:1,componentType:5126,count:positions.length/3,type:'VEC3'},{bufferView:2,componentType:5126,count:positions.length/3,type:'VEC4'}]};
  const encoded=new TextEncoder().encode(JSON.stringify(json)),jsonSize=Math.ceil(encoded.length/4)*4,total=12+8+jsonSize+8+offset,out=new Uint8Array(total),view=new DataView(out.buffer);
  view.setUint32(0,0x46546c67,true);view.setUint32(4,2,true);view.setUint32(8,total,true);view.setUint32(12,jsonSize,true);view.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+jsonSize);out.set(encoded,20);let at=20+jsonSize;view.setUint32(at,offset,true);view.setUint32(at+4,0x004e4942,true);at+=8;for(const b of buffers){out.set(new Uint8Array(b.buffer),at);at+=b.byteLength;}return out;
}
