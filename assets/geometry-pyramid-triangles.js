import {regularBase} from './geometry-workbench-model.js';
export function notableTriangles(s){
 if(s.mode!=='explore'||s.shape!=='regularPyramid'||s.n!==4||s.frustum||['nested','cavalieri','platonic'].includes(s.tool))return[];
 const [A,B]=regularBase(s.a,4,-s.h/2),O=[0,-s.h/2,0],E=[0,s.h/2,0],M=A.map((v,i)=>(v+B[i])/2);
 return[
  {key:'triangleApothem',name:'Altura e apótema da base',color:'#ae5718',points:[E,O,M],names:['E','O','M'],sides:['h','ap','g'],right:1},
  {key:'triangleVertex',name:'E–A–centro da base',color:'#7654ad',points:[E,O,A],names:['E','O','A'],sides:['h','AO','EA'],right:1},
  {key:'triangleFace',name:'Metade da face',color:'#1d7395',points:[E,M,A],names:['E','M','A'],sides:['g','a/2','EA'],right:1}
 ].filter(t=>s[t.key]);
}
