import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,sanitizeStudio,model,measures,solidName} from '../assets/geometry-workbench-model.js';
import {renderSolid} from '../assets/geometry-workbench-render.js';
import {arSolid,solidGLB} from '../assets/geometry-ar-model.js';
import {nestedSolids} from '../assets/geometry-nested.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7);
test('cap height and wedge angle survive portable state and respect geometric bounds',()=>{
 const s=sanitizeStudio({...defaults(),shape:'esfera',spherePart:'cap',a:2,capHeight:99,wedgeAngle:123.6});
 assert.equal(s.capHeight,20);assert.equal(s.wedgeAngle,124);assert.equal(s.spherePart,'cap');
 assert.equal(sanitizeStudio({...s,spherePart:'invalid'}).spherePart,'whole');
});
test('spherical cap and wedge use their actual geometry and analytic measurements in SVG and AR',()=>{
 for(const spherePart of ['cap','wedge'])for(const value of [1,90,180,270,360]){
  const s=sanitizeStudio({...defaults(),shape:'esfera',spherePart,a:4,capHeight:Math.max(.05,Math.min(value/45,8)),wedgeAngle:value}),m=model(s),metrics=measures(s);
  assert.ok(m.faces.length);assert.ok(metrics.volume>0);assert.ok(!/NaN|Infinity/.test(renderSolid(s)));
  if(spherePart==='cap'){near(Math.max(...m.vertices.map(p=>p[1])),s.a);near(Math.min(...m.vertices.map(p=>p[1])),s.a-s.capHeight);}
  else near(metrics.volume,4*Math.PI*s.a**3/3*value/360);
  const ar=arSolid({studio:s});assert.equal(ar.name,solidName(s));assert.equal(ar.roundSphere,false);assert.ok(JSON.stringify(ar.faces)===JSON.stringify(m.faces));assert.ok(solidGLB(ar).length>100);
 }
 const half={...defaults(),shape:'esfera',spherePart:'cap',a:4,capHeight:4};near(measures(half).volume,2*Math.PI*64/3);
 assert.equal(nestedSolids({...half,nested:'sphereCube'}).inner.spherePart,'whole');
});
