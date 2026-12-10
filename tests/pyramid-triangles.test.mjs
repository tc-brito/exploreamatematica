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

test('triangle face stays fixed while the observer rotates the pyramid',()=>{
 const s={...defaults(),shape:'regularPyramid',n:4,triangleFace:true};
 const expected=notableTriangles(s);
 for(const rx of [-.7,0,.38,.9])for(const ry of [-2.8,0,.56,3])assert.deepEqual(notableTriangles({...s,rx,ry}),expected);
});

test('manual triangle annotation positions survive dimension changes and triangle toggles',()=>{
 const s={...defaults(),triangleLabels:{h:{dx:42,dy:-31},EC:{dx:18,dy:20}},shape:'regularPyramid',n:4,triangleFace:true};
 for(const changes of [{a:14,h:9},{triangleFace:false},{triangleFace:true}])assert.deepEqual(sanitizeStudio({...s,...changes}).triangleLabels,s.triangleLabels);
 const t=notableTriangles(s)[0];assert.equal(t.names[2],'C');
});

test('curved solid dimensions remain draggable and sphere radius omits its value',()=>{
 for(const shape of ['cone','cilindro','esfera']){
 const s={...defaults(),shape,triangleLabels:{dimr:{dx:42,dy:24}}};
 const svg=renderSolid(sanitizeStudio(s));assert.ok(svg.includes('data-triangle-label="dimr"'));assert.ok(svg.includes('data-triangle-dx="42"'));assert.deepEqual(sanitizeStudio({...s,a:12,showMeasures:false}).triangleLabels,s.triangleLabels);
 if(shape==='esfera')assert.ok(!svg.includes('r = '));
 }
});

test('full-height cap has a closed outline and wedge has two radial segments',()=>{
 const s={...defaults(),shape:'esfera',a:10};
 assert.ok(renderSolid({...s,spherePart:'cap',capHeight:20}).includes('class="complete-cap-outline"'));
 const svg=renderSolid({...s,spherePart:'wedge',wedgeAngle:112});assert.equal((svg.match(/class="wedge-radius"/g)||[]).length,2);
});

test('wedge and lune angle annotations preserve dragged offsets across angle and visibility changes',()=>{
 for(const spherePart of ['wedge','lune'])for(const wedgeAngle of [45,112,240]){
 const s=sanitizeStudio({...defaults(),shape:'esfera',spherePart,wedgeAngle,triangleLabels:{dimTheta:{dx:62,dy:-27}}});
 const svg=renderSolid(s);assert.ok(svg.includes('data-triangle-label="dimTheta"'));assert.ok(svg.includes('data-triangle-dx="62"'));assert.ok(svg.includes('data-triangle-dy="-27"'));
 assert.deepEqual(sanitizeStudio({...s,showMeasures:false}).triangleLabels,s.triangleLabels);
 }
});
