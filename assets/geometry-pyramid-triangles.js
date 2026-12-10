import {regularBase} from './geometry-workbench-model.js';
export function notableTriangles(s){
 if(s.mode!=='explore'||s.shape!=='regularPyramid'||s.n!==4||s.frustum||['nested','cavalieri','platonic'].includes(s.tool))return[];
 const base=regularBase(s.a,4,-s.h/2),O=[0,-s.h/2,0],E=[0,s.h/2,0];
 const depth=p=>p[1]*Math.sin(.38)+(-p[0]*Math.sin(.56)+p[2]*Math.cos(.56))*Math.cos(.38);
 let edge=0;for(let i=1;i<4;i++)if(depth(base[i])+depth(base[(i+1)%4])>depth(base[edge])+depth(base[(edge+1)%4])+1e-9)edge=i;
 const next=(edge+1)%4,index=depth(base[edge])>=depth(base[next])?edge:next,A=base[index],B=base[index===edge?next:edge],vertex=String.fromCharCode(65+index),M=A.map((v,i)=>(v+B[i])/2);
 const rightIndex=base.reduce((best,p,i)=>p[0]*Math.cos(.56)+p[2]*Math.sin(.56)>base[best][0]*Math.cos(.56)+base[best][2]*Math.sin(.56)?i:best,0),R=base[rightIndex],rightName=String.fromCharCode(65+rightIndex);
 return[
  {key:'triangleApothem',name:'Altura e apótema da base',color:'#ae5718',points:[E,O,M],names:['E','O','M'],sides:['h','ap','g'],right:1},
  {key:'triangleVertex',name:'Aresta lateral e centro da base',color:'#7654ad',points:[E,O,R],names:['E','O',rightName],sides:['h',rightName+'O','E'+rightName],right:1},
  {key:'triangleFace',name:'Metade da face',color:'#1d7395',points:[E,M,R],names:['E','M',rightName],sides:['g','a/2','E'+rightName],right:1}
 ].filter(t=>s[t.key]);
}
