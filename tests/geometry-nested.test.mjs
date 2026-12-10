import test from 'node:test';
import assert from 'node:assert/strict';
import {NESTED_TYPES,NESTED_PAIRS,nestedSolids,positionNestedFaces} from '../assets/geometry-nested.js';
import {defaults,model,sanitizeStudio} from '../assets/geometry-workbench-model.js';
import {arSolid,solidGLB} from '../assets/geometry-ar-model.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('new inscribed solids obey exact tangency and share dimensions with AR',()=>{
 for(const nested of Object.keys(NESTED_TYPES)){
  const s={...defaults(),tool:'nested',nested,a:5.1},pair=nestedSolids(s);
  assert.equal(sanitizeStudio(s).nested,nested);
  const exported=arSolid({studio:s});assert.equal(exported.components.length,2);assert.ok(solidGLB(exported).length>100);
  assert.deepEqual(exported.components[0].faces,positionNestedFaces(model(pair.outer).faces,pair.outer));
  assert.deepEqual(exported.components[1].faces,positionNestedFaces(model(pair.inner).faces,pair.inner));
  if(nested==='cubeSphere')for(const p of model(pair.inner).vertices)near(Math.hypot(...p),s.a);
  if(nested==='sphereCylinder'){near(pair.outer.h,2*pair.inner.a);near(pair.outer.a,pair.inner.a);}
  if(nested==='cylinderCube'){near(pair.outer.a,2*pair.inner.a);near(pair.inner.h,pair.outer.a);}
  if(nested==='cubeCylinder'){for(const p of model(pair.inner).vertices)near(Math.hypot(p[0],p[2]),pair.outer.a);near(pair.inner.a,pair.outer.h);}
 }
});
test('regular prism and pyramid constructions have exact contact and containment across all bases',()=>{
 for(const n of [3,4,5,6])for(const a of [1,6,20])for(const h of [.5,8,20]){
  const s={...defaults(),n,a,h},ap=a/(2*Math.tan(Math.PI/n));
  for(const nested of ['cylinderPrism','conePrism','pyramidPrism','conePyramid']){
   const {inner,outer}=nestedSolids({...s,nested});near(inner.h,outer.h);near(outer.a,a);
   if(nested==='pyramidPrism')near(inner.a,a);else near(inner.a,ap);
   if(nested==='conePyramid')near(inner.a/inner.h,ap/outer.h);
  }
  for(const nested of ['spherePrism','spherePyramid']){
   const {inner,outer}=nestedSolids({...s,nested}),center=[0,inner.centerY||0,0],r=inner.a;
   for(const f of model(outer).faces){
    const [p,q,t]=f.points,u=q.map((v,i)=>v-p[i]),v=t.map((v,i)=>v-p[i]),normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    near(Math.abs(normal.reduce((sum,x,i)=>sum+x*(center[i]-p[i]),0))/Math.hypot(...normal),r);
   }
   near(center[1]-r,-outer.h/2);
  }
 }
});
test('insphere and inscribed cylinder in a cone retain exact tangency for different heights and radii',()=>{
 for(const a of [.5,4,20])for(const h of [.5,6,20]){
  const s={...defaults(),a,h},sphere=nestedSolids({...s,nested:'sphereCone'}).inner,g=Math.hypot(a,h);
  near(sphere.centerY-sphere.a,-h/2);near(a*(h/2-sphere.centerY)/g,sphere.a);
  for(const nestedRatio of [.1,.5,.95]){
   const {inner,outer}=nestedSolids({...s,nested:'cylinderCone',nestedRatio});
   near(inner.centerY-inner.h/2,-h/2);near(inner.a,outer.a*(1-inner.h/outer.h));
   for(const p of positionNestedFaces(model(inner).faces,inner).flatMap(f=>f.points)){assert.ok(p[1]>=-h/2-1e-7&&p[1]<=h/2+1e-7);assert.ok(Math.hypot(p[0],p[2])<=a*(h/2-p[1])/h+1e-7);}
  }
 }
});

test('all twenty ordered pairs stay inside their hosts across bases and proportions',()=>{
 assert.equal(Object.keys(NESTED_PAIRS).length,20);
 for(const nested of Object.keys(NESTED_PAIRS))for(const n of [3,4,5,6])for(const nestedRatio of [.2,.7,.95]){
 const {inner,outer}=nestedSolids({...defaults(),tool:'nested',nested,n,a:5,h:8,nestedRatio});
 const points=positionNestedFaces(model(inner).faces,inner).flatMap(f=>f.points),tol=1e-6;
 const outerModel=model(outer),center=outerModel.vertices.reduce((sum,p)=>sum.map((v,i)=>v+p[i]/outerModel.vertices.length),[0,0,0]);
 for(const p of points){
 if(outer.shape==='esfera')assert.ok(Math.hypot(...p)<=outer.a+tol,nested);
 else if(outer.shape==='cilindro'||outer.shape==='cone'){
 assert.ok(Math.abs(p[1])<=outer.h/2+tol,nested);
 const r=outer.shape==='cone'?outer.a*(outer.h/2-p[1])/outer.h:outer.a;assert.ok(Math.hypot(p[0],p[2])<=r+tol,nested);
 }else for(const f of outerModel.faces){
 const [a,b,c]=f.points,u=b.map((v,i)=>v-a[i]),v=c.map((v,i)=>v-a[i]),normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],dot=q=>normal.reduce((sum,v,i)=>sum+v*(q[i]-a[i]),0);
 assert.ok(dot(p)*Math.sign(dot(center))>=-tol*Math.max(1,Math.hypot(...normal)),nested);
 }
 }
 }
});
