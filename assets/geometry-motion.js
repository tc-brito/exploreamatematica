import { slantData } from './geometry-workbench-model.js';
import { featureEdges } from './geometry-appearance.js';
import {revolutionMesh,revolutionProfile,revolvePoint} from './geometry-model.js';
import {project,renderSolid} from './geometry-workbench-render.js';
export const revolutionShape=s=>['cilindro','cone','esfera'].includes(s.shape)?s.shape:'cilindro';
export function revolutionModel(s){
 const faces=revolutionMesh(revolutionShape(s),s.a,s.h,s.revolutionAngle,s.revolutionAxis,s.frustum&&s.shape==='cone'?s.top:0).map((f,i)=>({...f,points:f.points.map(p=>p.map(v=>Math.abs(v)<1e-9?0:v)),id:'revolution'+i,group:f.cut?'cut':'lateral'}));
 const vertices=[],lookup=new Map(),edges=new Map();
 const index=p=>{const key=p.map(v=>v.toFixed(7)).join(',');if(!lookup.has(key)){lookup.set(key,vertices.length);vertices.push(p);}return lookup.get(key);};
 for(const f of faces){f.indices=f.points.map(index);f.indices.forEach((a,i)=>{const b=f.indices[(i+1)%f.indices.length],key=[a,b].sort((a,b)=>a-b).join(',');if(!edges.has(key))edges.set(key,{a,b});});}
 const edgeKey=ps=>ps.map(p=>p.map(v=>v.toFixed(6)).join(',')).sort().join('|');
 const features=new Set(featureEdges(faces).map(edgeKey));
 for(const edge of edges.values())edge.feature=features.has(edgeKey([vertices[edge.a],vertices[edge.b]]));
 return {faces,vertices,edges:[...edges.values()]};
}
export const revolutionSpan=s=>Math.max(2*s.a,s.shape==='esfera'?2*s.a:s.h)*1.3;
export function renderRevolution(s,flat=false,span=revolutionSpan(s)){
 const shape=revolutionShape(s),profile=revolutionProfile(shape,s.a,s.h,s.frustum&&shape==='cone'?s.top:0),extent=span;
 const state={...s,shape,lineWidth:1.5,showMeasures:false,showLabels:false,points:[],planes:[],angles:[],segments:[]},m=revolutionModel(state);
 const camera=flat?{...s,rx:0,ry:0,zoom:1}:s;
 const pr=project(camera,profile,false,extent,true,true),at=pr.at;
 const mapped=flat?profile:profile.map(p=>revolvePoint(p,0,s.revolutionAxis));
 const polygon=pr.points(mapped),H=shape==='esfera'?s.a:s.h/2,axis=s.revolutionAxis==='x'&&!flat?[[-H*1.3,0,0],[H*1.3,0,0]]:[[0,-H*1.3,0],[0,H*1.3,0]];
 let html=!flat&&m.faces.length?renderSolid(state,{model:m,span:extent,origin:true,fixedSpan:true}):'';
 html+=`<g class="revolution-guide" pointer-events="none"><path d="M${at(axis[0])}L${at(axis[1])}" stroke="#754813" stroke-width="2" stroke-dasharray="7 5"/>${flat||s.revolutionAngle<360?`<polygon points="${polygon}" fill="#e3a24a" fill-opacity="${flat?.3:.16}" stroke="#b76330" stroke-width="2.5"/>`:String('')}<text x="${Math.min(570,Math.max(18,at(axis[1])[0]+14))}" y="${Math.min(382,Math.max(18,at(axis[1])[1]+12))}" fill="#754813" font-size="17">${flat?'eixo':s.revolutionAxis}</text></g>`;
 if(s.showMeasures){
  const transform=p=>flat?p:revolvePoint(p,0,s.revolutionAxis),value=(name,n)=>name+(s.hideAnswers?'':' = '+new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(n));
  const dimension=(p,q,label,dx,dy)=>{const a=at(transform(p)),b=at(transform(q)),x=(a[0]+b[0])/2+dx,y=(a[1]+b[1])/2+dy;return `<g class="motion-measure" pointer-events="none"><path d="M${a}L${b}" stroke="#754813" stroke-width="1.5" stroke-dasharray="4 3"/><text x="${x}" y="${y}" text-anchor="middle" font-size="16" fill="#754813" paint-order="stroke" stroke="#fff" stroke-width="3">${label}</text></g>`;};
  const y=shape==='esfera'?0:-s.h/2;
  if(s.measureG!==false&&shape==='cone'){const data=slantData({...s,shape});html+=dimension(data.p,data.q,value('g',data.g),24,0);}
  if(s.measureA)html+=dimension([0,y,0],[s.a,y,0],value('r',s.a),0,22);
  if(s.measureH&&shape!=='esfera')html+=dimension([0,-s.h/2,0],[0,s.h/2,0],value('h',s.h),-30,0);
 }
 return html;
}
