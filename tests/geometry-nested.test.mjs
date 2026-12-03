import test from 'node:test';
import assert from 'node:assert/strict';
import {NESTED_TYPES,nestedSolids} from '../assets/geometry-nested.js';
import {defaults,model,sanitizeStudio} from '../assets/geometry-workbench-model.js';
import {arSolid,solidGLB} from '../assets/geometry-ar-model.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('new inscribed solids obey exact tangency and share dimensions with AR',()=>{
 for(const nested of Object.keys(NESTED_TYPES)){
  const s={...defaults(),tool:'nested',nested,a:5.1},pair=nestedSolids(s);
  assert.equal(sanitizeStudio(s).nested,nested);
  const exported=arSolid({studio:s});assert.equal(exported.components.length,2);assert.ok(solidGLB(exported).length>100);
  assert.deepEqual(exported.components[0].faces,model(pair.outer).faces);
  assert.deepEqual(exported.components[1].faces,model(pair.inner).faces);
  if(nested==='cubeSphere')for(const p of model(pair.inner).vertices)near(Math.hypot(...p),s.a);
  if(nested==='sphereCylinder'){near(pair.outer.h,2*pair.inner.a);near(pair.outer.a,pair.inner.a);}
  if(nested==='cylinderCube'){near(pair.outer.a,2*pair.inner.a);near(pair.inner.h,pair.outer.a);}
  if(nested==='cubeCylinder'){for(const p of model(pair.inner).vertices)near(Math.hypot(p[0],p[2]),pair.outer.a);near(pair.inner.a,pair.outer.h);}
 }
});
