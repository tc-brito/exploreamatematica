export const SOLID_PALETTES={didactic:'Bases e faces',green:'Verde',blue:'Azul',amber:'Âmbar',purple:'Violeta',teal:'Turquesa',custom:'Personalizada'};
const colors={green:'#70a58a',blue:'#619bc6',amber:'#e3a24a',purple:'#a68ac7',teal:'#54a8a1'};
const lateral=['#619bc6','#e3a24a','#a68ac7','#54a8a1','#b0bd6f','#c78264'];
export function appearance(raw={}){return{palette:Object.hasOwn(SOLID_PALETTES,raw.palette)?raw.palette:'didactic',color:typeof raw.solidColor==='string'&&/^#[0-9a-f]{6}$/i.test(raw.solidColor)?raw.solidColor:'#70a58a',transparency:Number.isFinite(raw.transparency)?Math.max(0,Math.min(85,raw.transparency)):0,edges:raw.outlineEdges!==false};}
export function faceColor(f,i,a){if(a.palette==='custom')return a.color;if(a.palette!=='didactic')return colors[a.palette];if(f.group==='base')return colors.green;if(f.id==='lateral'||f.smooth)return colors.blue;const index=f.id?.startsWith('side')?Number(f.id.slice(4)):i;return lateral[Math.abs(index)%lateral.length];}
const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
export function featureEdges(faces){
 const edges=new Map();
 for(const f of faces){let n=[0,0,0];for(let i=1;i<f.points.length-1&&Math.hypot(...n)<1e-9;i++)n=cross(sub(f.points[i],f.points[0]),sub(f.points[i+1],f.points[0]));const len=Math.hypot(...n);if(len<1e-9)continue;n=n.map(x=>x/len);
  for(let i=0;i<f.points.length;i++){const p=f.points[i],q=f.points[(i+1)%f.points.length];if(Math.hypot(...sub(p,q))<1e-7)continue;const key=[p,q].map(p=>p.map(x=>x.toFixed(6)).join(',')).sort().join('|');if(!edges.has(key))edges.set(key,{p,q,normals:[]});edges.get(key).normals.push(n);}
 }
 return [...edges.values()].filter(e=>e.normals.length===1||e.normals.some(n=>Math.abs(dot(n,e.normals[0]))<Math.cos(.25))).map(({p,q})=>[p,q]);
}
