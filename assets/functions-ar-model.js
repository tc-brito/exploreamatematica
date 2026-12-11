import { curvePath, graphGeometry } from './plot.js';

// Quick Look exports only standard PBR materials. Unlit materials load in the
// web preview but the bundled USDZ exporter silently omits their entire meshes.
// Tubes, rather than glTF line primitives, also render in iOS Quick Look.
// Sample with the plot's own adaptive sampler so poles and domain gaps stay open.
export function graphARScene(options) {
  const { xmin, xmax, ymin, ymax } = options;
  if (![xmin,xmax,ymin,ymax].every(Number.isFinite) || xmin>=xmax || ymin>=ymax)
    throw Error('A janela do gráfico não é válida para AR.');
  const g = graphGeometry(options), scale = .8 / Math.max(g.W,g.H), groups = [];
  const point = (x,y,z=0) => [(x-g.left-g.W/2)*scale,(g.top+g.H-y)*scale,z];
  function group(name,color) {
    const lines=[]; groups.push({name,color,lines});
    return (a,b,radius=.0008) => { if(Math.hypot(...a.map((v,i)=>v-b[i]))>1e-8)lines.push({a,b,radius}); };
  }
  function clip(a,b) {
    // Liang–Barsky clipping, including curves that enter through the top/bottom.
    const dx=b[0]-a[0],dy=b[1]-a[1];let lo=0,hi=1;
    const ps=[-dx,dx,-dy,dy],qs=[a[0]-g.left,g.left+g.W-a[0],a[1]-g.top,g.top+g.H-a[1]];
    for(let i=0;i<4;i++){if(Math.abs(ps[i])<1e-12){if(qs[i]<0)return null;}else{const t=qs[i]/ps[i];if(ps[i]<0)lo=Math.max(lo,t);else hi=Math.min(hi,t);if(lo>hi)return null;}}
    return [[a[0]+lo*dx,a[1]+lo*dy],[a[0]+hi*dx,a[1]+hi*dy]];
  }
  let visible=0;
  for(const curve of options.curves || []) {
    const line=group(curve.label || curve.name || 'Função',curve.color);
    const fn=x=>x<(curve.domainMin??-Infinity)||x>(curve.domainMax??Infinity)?NaN:curve.fn(x);
    const path=curvePath(fn,options,curve.breaks||[]); let last=null;
    for(const match of path.matchAll(/([ML])(-?[\d.]+),(-?[\d.]+)/g)) {
      const next=[+match[2],+match[3]];
      if(match[1]==='L' && last){const segment=clip(last,next);if(segment)line(point(...segment[0],.002),point(...segment[1],.002),.0014);}
      last=next;
    }
    if(groups.at(-1).lines.length)visible++;
  }
  if(!visible)throw Error('Nenhuma curva visível nesta janela. Ative uma função ou ajuste o zoom e tente novamente.');
  const grid=group('Malha','#c7d1ca'),axis=group('Eixos e valores','#344c43');
  const step=span=>{const p=10**Math.floor(Math.log10(span/8));return [1,2,2.5,5,10].map(v=>v*p).find(v=>v>=span/8);};
  const ticks=(min,max)=>{const d=step(max-min),out=[];for(let n=Math.ceil(min/d);n*d<=max+d*1e-7 && out.length<20;n++)out.push(Math.abs(n*d)<d*1e-8?0:n*d);return out;};
  const axisX=g.X(Math.max(xmin,Math.min(xmax,0))),axisY=g.Y(Math.max(ymin,Math.min(ymax,0)));
  const glyphs={0:[[[0,0],[1,0],[1,2],[0,2],[0,0]]],1:[[[.2,1.6],[.6,2],[.6,0]]],2:[[[0,2],[1,2],[1,1],[0,1],[0,0],[1,0]]],3:[[[0,2],[1,2],[1,0],[0,0]],[[0,1],[1,1]]],4:[[[0,2],[0,1],[1,1]],[[1,2],[1,0]]],5:[[[1,2],[0,2],[0,1],[1,1],[1,0],[0,0]]],6:[[[1,2],[0,2],[0,0],[1,0],[1,1],[0,1]]],7:[[[0,2],[1,2],[.2,0]]],8:[[[0,1],[0,2],[1,2],[1,0],[0,0],[0,1],[1,1]]],9:[[[1,1],[0,1],[0,2],[1,2],[1,0],[0,0]]],'-':[[[0,1],[1,1]]],'.':[[[.4,0],[.5,0]]],x:[[[0,0],[1,2]],[[0,2],[1,0]]],y:[[[0,2],[.5,1],[1,2]],[[.5,1],[.5,0]]],e:[[[1,2],[0,2],[0,0],[1,0]],[[0,1],[.8,1]]],'+':[[[0,1],[1,1]],[[.5,.4],[.5,1.6]]]};
  function label(text,x,y) {
    const unit=3.6,origin=x-text.length*unit*.8;
    for(const [i,char] of [...text].entries())for(const path of glyphs[char]||[])for(let j=1;j<path.length;j++) {
      const at=p=>point(origin+(i*1.6+p[0])*unit,y-p[1]*unit,.001);
      axis(at(path[j-1]),at(path[j]),.00045);
    }
  }
  const number=n=>Math.abs(n)>=10000 || (n!==0&&Math.abs(n)<.001)?n.toExponential(0):String(+n.toFixed(4));
  for(const x of ticks(xmin,xmax)) {
    const px=g.X(x);if(options.grid!==false&&x!==0)grid(point(px,g.top,-.001),point(px,g.top+g.H,-.001),.00035);
    axis(point(px,axisY-3),point(px,axisY+3),.0006);if(x!==0)label(number(x),px,axisY+16);
  }
  for(const y of ticks(ymin,ymax)) {
    const py=g.Y(y);if(options.grid!==false&&y!==0)grid(point(g.left,py,-.001),point(g.left+g.W,py,-.001),.00035);
    axis(point(axisX-3,py),point(axisX+3,py),.0006);if(y!==0)label(number(y),axisX-18,py+4);
  }
  axis(point(g.left,axisY),point(g.left+g.W,axisY));
  axis(point(axisX,g.top),point(axisX,g.top+g.H));
  for(const dy of [-4,4])axis(point(g.left+g.W-8,axisY+dy),point(g.left+g.W,axisY));
  for(const dx of [-4,4])axis(point(axisX+dx,g.top+8),point(axisX,g.top));
  label('x',g.left+g.W+12,axisY+4);label('y',axisX,g.top-8);
  return {name:'Gráfico de funções',groups:groups.filter(g=>g.lines.length)};
}

export function graphARPose(pose = {}) {
  const finite=(value,fallback)=>value!==null&&value!==''&&Number.isFinite(Number(value))?Number(value):fallback;
  return {tilt:Math.max(0,Math.min(90,finite(pose.tilt,90))),height:Math.max(0,Math.min(1.5,finite(pose.height,0)))};
}

export function graphGLB(options, requestedPose = {}) {
  const scene=graphARScene(options),pose=graphARPose(requestedPose),angle=(pose.tilt-90)*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle);
  const rotate=p=>[p[0],p[1]*c-p[2]*s,p[1]*s+p[2]*c];
  const meshes=[];let floor=Infinity;
  for(const group of scene.groups) {
    const positions=[],normals=[];
    for(const {a,b,radius} of group.lines) {
      const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy),u=[-dy/length,dx/length,0];
      const radial=i=>[u[0]*Math.cos(i*Math.PI/3),u[1]*Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)];
      for(let i=0;i<6;i++) {
        const n=radial(i),m=radial(i+1);
        for(const [p,normal] of [[a,n],[b,m],[b,n],[a,n],[a,m],[b,m]]) {
          const q=rotate(p.map((v,k)=>v+normal[k]*radius));positions.push(...q);normals.push(...rotate(normal));floor=Math.min(floor,q[1]);
        }
      }
    }
    meshes.push({...group,positions,normals});
  }
  for(const mesh of meshes)for(let i=1;i<mesh.positions.length;i+=3)mesh.positions[i]+=pose.height-floor;
  // A small ground marker keeps the height meaningful when native AR places the
  // model's lowest point on a surface. Without it Quick Look recenters the graph.
  if(pose.height>0) {
    const positions=[],normals=[];
    for(const [x,z] of [[.015,.002],[.002,.015]])for(const p of [[-x,0,-z],[x,0,z],[x,0,-z],[-x,0,-z],[-x,0,z],[x,0,z]]){positions.push(...p);normals.push(0,1,0);}
    meshes.push({name:'Referência da superfície',color:'#65716b',positions,normals});
  }
  const buffers=[],json={asset:{version:'2.0',generator:'Explore a Matemática'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name:scene.name}],meshes:[{primitives:[]}],materials:[],buffers:[{byteLength:0}],bufferViews:[],accessors:[]};
  let offset=0;
  for(const mesh of meshes) {
    const {positions,normals}=mesh,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
    positions.forEach((v,i)=>{const k=i%3;min[k]=Math.min(min[k],v);max[k]=Math.max(max[k],v);});
    const view=json.bufferViews.length,accessor=json.accessors.length;
    for(const data of [positions,normals]){const bytes=new Float32Array(data);buffers.push(bytes);json.bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.byteLength,target:34962});offset+=bytes.byteLength;}
    json.accessors.push({bufferView:view,componentType:5126,count:positions.length/3,type:'VEC3',min,max},{bufferView:view+1,componentType:5126,count:normals.length/3,type:'VEC3'});
    const color=/^#[\da-f]{6}$/i.test(mesh.color)?mesh.color:'#2463eb',linear=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
    json.materials.push({name:mesh.name,doubleSided:true,pbrMetallicRoughness:{baseColorFactor:[...[1,3,5].map(i=>linear(parseInt(color.slice(i,i+2),16)/255)),1],metallicFactor:0,roughnessFactor:1}});
    json.meshes[0].primitives.push({attributes:{POSITION:accessor,NORMAL:accessor+1},material:json.materials.length-1,mode:4});
  }
  json.buffers[0].byteLength=offset;
  const text=new TextEncoder().encode(JSON.stringify(json)),size=Math.ceil(text.length/4)*4,out=new Uint8Array(28+size+offset),view=new DataView(out.buffer);
  view.setUint32(0,0x46546c67,true);view.setUint32(4,2,true);view.setUint32(8,out.length,true);view.setUint32(12,size,true);view.setUint32(16,0x4e4f534a,true);out.fill(32,20,20+size);out.set(text,20);
  let at=20+size;view.setUint32(at,offset,true);view.setUint32(at+4,0x004e4942,true);at+=8;for(const data of buffers){out.set(new Uint8Array(data.buffer),at);at+=data.byteLength;}
  return out;
}
