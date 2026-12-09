import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,sanitizeStudio,model,measures,area3D,metricText} from '../assets/geometry-workbench-model.js';
import {arSolid,solidGLB} from '../assets/geometry-ar-model.js';
test('spherical lune is only a curved surface, with area proportional to its angle and exportable in AR',()=>{
 for(const wedgeAngle of [30,90,180,360]){
  const s=sanitizeStudio({...defaults(),shape:'esfera',spherePart:'lune',wedgeAngle}),m=model(s),metrics=measures(s);
  assert.equal(s.spherePart,'lune');assert.ok(m.faces.length>0);assert.ok(m.faces.every(f=>f.group==='lateral'));
  for(const p of m.vertices)assert.ok(Math.abs(Math.hypot(...p)-s.a)<1e-7);
  assert.ok(Math.abs(metrics.area-4*Math.PI*s.a*s.a*wedgeAngle/360)<1e-7);assert.equal(metrics.volume,0);
  const area=m.faces.reduce((sum,f)=>sum+area3D(f.points),0);assert.ok(Math.abs(area/metrics.area-1)<.025);
  assert.ok(solidGLB(arSolid({studio:s})).byteLength>100);
 }
});
