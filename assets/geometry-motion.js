import {revolutionMesh,revolutionProfile,revolvePoint} from './geometry-model.js';
import {project,renderSolid} from './geometry-workbench-render.js';
export const revolutionShape=s=>['cilindro','cone','esfera'].includes(s.shape)?s.shape:'cilindro';
export function revolutionModel(s){
 const faces=revolutionMesh(revolutionShape(s),s.a,s.h,s.revolutionAngle,s.revolutionAxis,s.frustum&&s.shape==='cone'?s.top:0).map((f,i)=>({...f,id:'revolution'+i,group:f.cut?'cut':'lateral'}));
 const vertices=[],lookup=new Map(),edges=new Map();
 const index=p=>{const key=p.map(v=>v.toFixed(7)).join(',');if(!lookup.has(key)){lookup.set(key,vertices.length);vertices.push(p);}return lookup.get(key);};
 for(const f of faces){f.indices=f.points.map(index);f.indices.forEach((a,i)=>{const b=f.indices[(i+1)%f.indices.length],key=[a,b].sort((a,b)=>a-b).join(',');if(!edges.has(key))edges.set(key,{a,b});});}
 return {faces,vertices,edges:[...edges.values()]};
}
export function renderRevolution(s,flat=false){
 const shape=revolutionShape(s),profile=revolutionProfile(shape,s.a,s.h,s.frustum&&shape==='cone'?s.top:0),extent=Math.max(2*s.a,shape==='esfera'?2*s.a:s.h)*1.3;
 const state={...s,shape,showMeasures:false,showLabels:false,points:[],planes:[],angles:[],segments:[]},m=revolutionModel(state);
 const camera=flat?{...s,rx:0,ry:0,zoom:1}:s;
 const pr=project(camera,profile,false,extent,true),at=pr.at;
 const mapped=flat?profile:profile.map(p=>revolvePoint(p,0,s.revolutionAxis));
 const polygon=pr.points(mapped),H=shape==='esfera'?s.a:s.h/2,axis=s.revolutionAxis==='x'&&!flat?[[-H*1.3,0,0],[H*1.3,0,0]]:[[0,-H*1.3,0],[0,H*1.3,0]];
 let html=!flat&&m.faces.length?renderSolid(state,{model:m,span:extent,origin:true}):'';
 html+=`<g class="revolution-guide" pointer-events="none"><path d="M${at(axis[0])}L${at(axis[1])}" stroke="#754813" stroke-width="2" stroke-dasharray="7 5"/><polygon points="${polygon}" fill="#e3a24a" fill-opacity="${flat?.3:.16}" stroke="#b76330" stroke-width="2.5"/><text x="${at(axis[1])[0]+14}" y="${at(axis[1])[1]+12}" fill="#754813" font-size="17">${flat?'eixo':s.revolutionAxis}</text></g>`;
 return html;
}
