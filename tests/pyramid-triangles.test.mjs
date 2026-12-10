import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,sanitizeStudio,norm,sub,dot,regularBase} from '../assets/geometry-workbench-model.js';
import {notableTriangles} from '../assets/geometry-pyramid-triangles.js';
import {renderSolid} from '../assets/geometry-workbench-render.js';
test('three square-pyramid triangles are right triangles with the intended lengths',()=>{
 for(const a of [.5,10,20])for(const h of [.5,6,20]){
  const s={...defaults(),shape:'regularPyramid',n:4,a,h,triangleApothem:true,triangleVertex:true,triangleFace:true},ts=notableTriangles(s);assert.equal(ts.length,3);
  for(const t of ts){const [p,q,r]=t.points;assert.ok(Math.abs(dot(sub(p,q),sub(r,q)))<1e-7);assert.ok(norm(sub(p,q))>0);}
  const length=(t,i)=>norm(sub(ts[t].points[i],ts[t].points[(i+1)%3]));
  assert.ok(Math.abs(length(0,0)-h)<1e-8);assert.ok(Math.abs(length(0,1)-a/2)<1e-8);assert.ok(Math.abs(length(0,2)-Math.hypot(h,a/2))<1e-8);
  assert.ok(Math.abs(length(1,1)-a/Math.sqrt(2))<1e-8);assert.ok(Math.abs(length(2,1)-a/2)<1e-8);
 }
});
test('triangle switches are independent and survive shared-state sanitization',()=>{
 const flags=['triangleApothem','triangleVertex','triangleFace'];
 for(const key of flags){const s=sanitizeStudio({...defaults(),shape:'regularPyramid',n:4,[key]:true});assert.deepEqual(notableTriangles(s).map(t=>t.key),[key]);const svg=renderSolid(s);assert.equal((svg.match(/class="notable-triangle"/g)||[]).length,1);assert.ok(!renderSolid({...s,[key]:false}).includes('class="notable-triangle"'));}
 const s={...defaults(),shape:'regularPyramid',triangleFace:true};for(const extra of [{n:3},{n:5},{n:4,frustum:true},{n:4,mode:'build'},{n:4,shape:'cone'}])assert.equal(notableTriangles({...s,...extra}).length,0);
});

test('highlighted half-face follows the nearest lateral face as the camera rotates',()=>{
 for(const rx of [-.7,0,.38,.9])for(const ry of [-2.8,-1.5,0,.56,1.8,3]){
  const s={...defaults(),shape:'regularPyramid',n:4,rx,ry,triangleFace:true};
  const depth=p=>p[1]*Math.sin(rx)+(-p[0]*Math.sin(ry)+p[2]*Math.cos(ry))*Math.cos(rx);
  const base=regularBase(s.a,4,-s.h/2),midpoints=base.map((p,i)=>p.map((v,k)=>(v+base[(i+1)%4][k])/2));
  const triangle=notableTriangles(s)[0],mid=triangle.points[1];
  assert.ok(Math.abs(depth(mid)-Math.max(...midpoints.map(depth)))<1e-8);
  const index=base.findIndex(p=>norm(sub(p,triangle.points[2]))<1e-8);
  assert.equal(triangle.names[2],String.fromCharCode(65+index));
 }
});
