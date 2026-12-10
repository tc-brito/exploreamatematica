export const PLATONIC_NAMES={tetraedro:'Tetraedro',cubo:'Cubo · Hexaedro',octaedro:'Octaedro',dodecaedro:'Dodecaedro',icosaedro:'Icosaedro'};
const sub=(a,b)=>a.map((x,i)=>x-b[i]),dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=v=>Math.hypot(...v),unit=v=>v.map(x=>x/norm(v));
function hull(vertices){
 const sets=new Map(),N=vertices.length;
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++)for(let k=j+1;k<N;k++){
  let n=cross(sub(vertices[j],vertices[i]),sub(vertices[k],vertices[i]));if(norm(n)<1e-8)continue;n=unit(n);
  const distances=vertices.map(p=>dot(n,sub(p,vertices[i])));if(distances.some(d=>d>1e-7)&&distances.some(d=>d< -1e-7))continue;
  const ids=distances.flatMap((d,i)=>Math.abs(d)<1e-7?[i]:[]),key=ids.join(',');if(sets.has(key))continue;
  const center=[0,1,2].map(a=>ids.reduce((sum,i)=>sum+vertices[i][a],0)/ids.length);if(dot(n,center)<0)n=n.map(x=>-x);
  const u=unit(sub(vertices[ids[0]],center)),v=cross(n,u);
  ids.sort((a,b)=>Math.atan2(dot(sub(vertices[a],center),v),dot(sub(vertices[a],center),u))-Math.atan2(dot(sub(vertices[b],center),v),dot(sub(vertices[b],center),u)));
  sets.set(key,ids);
 }
 return [...sets.values()];
}
const phi=(1+Math.sqrt(5))/2,ico=[];for(const a of [-1,1])for(const b of [-phi,phi])ico.push([0,a,b],[a,b,0],[b,0,a]);
const cube=[];for(const a of [-1,1])for(const b of [-1,1])for(const c of [-1,1])cube.push([a,b,c]);
const vertices={tetraedro:[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],cubo:cube,octaedro:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],icosaedro:ico};
vertices.dodecaedro=hull(ico).map(ids=>[0,1,2].map(a=>ids.reduce((v,i)=>v+ico[i][a],0)/ids.length));
const templates=Object.fromEntries(Object.entries(vertices).map(([key,vertices])=>[key,{vertices,polygons:hull(vertices)}]));
const truncatedTemplates=new Map();
function truncatedTemplate(shape,amount){
 if(truncatedTemplates.has(shape+amount))return truncatedTemplates.get(shape+amount);
 const original=templates[shape]||templates.tetraedro,p=original.polygons[0].length,t=amount/(2+2*Math.cos(Math.PI/p)),vertices=[],directed=new Map(),neighbors=original.vertices.map(()=>new Set());
 const cut=(a,b)=>{const key=a+','+b;if(!directed.has(key)){directed.set(key,vertices.length);vertices.push(original.vertices[a].map((v,i)=>v*(1-t)+original.vertices[b][i]*t));}neighbors[a].add(b);return directed.get(key);};
 const polygons=original.polygons.map(face=>face.flatMap((v,i)=>{const next=face[(i+1)%face.length];return[cut(v,next),cut(next,v)];}));
 original.vertices.forEach((center,i)=>{const ids=[...neighbors[i]].map(j=>cut(i,j)),normal=unit(center),u=unit(sub(vertices[ids[0]],center)),v=unit(cross(normal,u));ids.sort((a,b)=>Math.atan2(dot(sub(vertices[a],center),v),dot(sub(vertices[a],center),u))-Math.atan2(dot(sub(vertices[b],center),v),dot(sub(vertices[b],center),u)));polygons.push(ids);});
 const result={vertices,polygons};truncatedTemplates.set(shape+amount,result);return result;
}
export function platonicModel(shape,a=4,truncated=false){
 const amount=truncated===true?1:Math.max(0,Math.min(1,Number(truncated)||0)),t=amount>0?truncatedTemplate(shape,amount):templates[shape]||templates.tetraedro,edge=norm(sub((templates[shape]||templates.tetraedro).vertices[(templates[shape]||templates.tetraedro).polygons[0][0]],(templates[shape]||templates.tetraedro).vertices[(templates[shape]||templates.tetraedro).polygons[0][1]])),vertices=t.vertices.map(p=>p.map(x=>x*a/edge)),edges=new Map();
 const faces=t.polygons.map((indices,i)=>{indices.forEach((v,j)=>{const b=indices[(j+1)%indices.length],key=[v,b].sort((a,b)=>a-b).join(',');if(!edges.has(key))edges.set(key,{a:v,b,faces:[]});edges.get(key).faces.push('poly'+i);});return{indices:[...indices],points:indices.map(i=>vertices[i]),id:'poly'+i,group:'lateral',smooth:false};});
 return{vertices,faces,edges:[...edges.values()]};
}
export function platonicMeasures(shape,a,truncated=false){const m=platonicModel(shape,a,truncated);let area=0,volume=0;for(const f of m.faces)for(let i=1;i<f.points.length-1;i++){const [p,q,r]=[f.points[0],f.points[i],f.points[i+1]];area+=norm(cross(sub(q,p),sub(r,p)))/2;volume+=dot(p,cross(q,r))/6;}return{base:0,topBase:0,perimeter:0,apothem:0,g:0,lateral:area,area,volume:Math.abs(volume),height:Math.max(...m.vertices.map(p=>p[1]))-Math.min(...m.vertices.map(p=>p[1]))};}
