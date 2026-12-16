import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,sanitizeStudio} from '../assets/geometry-workbench-model.js';
import {renderRevolution,revolutionModel} from '../assets/geometry-motion.js';
import {arSolid,solidGLB} from '../assets/geometry-ar-model.js';
test('revolution stays finite from planar profile to a full turn on both axes',()=>{
 for(const shape of ['cilindro','cone','esfera'])for(const revolutionAxis of ['x','y'])for(const revolutionAngle of [0,90,180,360]){
  const s={...defaults(),tool:'revolution',shape,revolutionAngle,revolutionAxis};
  for(const flat of [true,false])assert.ok(!/NaN|Infinity/.test(renderRevolution(s,flat)));
  const m=revolutionModel(s);assert.equal(m.faces.length===0,revolutionAngle===0);
  if(revolutionAngle>0)assert.ok(solidGLB(arSolid({studio:s})).length>100);else assert.throws(()=>arSolid({studio:s}),/plana/);
 }
});
test('motion preferences survive shared-state restoration',()=>{
 const s=sanitizeStudio({...defaults(),tool:'revolution',motion:'rotate',revolutionAngle:270,revolutionAxis:'x'});
 assert.equal(s.tool,'revolution');assert.equal(s.motion,'revolve');assert.equal(s.revolutionAxis,'x');assert.equal(s.revolutionAngle,270);
});
test('nested AR keeps both components concentric and makes the exterior transparent',()=>{
 for(const nested of ['sphereCube','coneCylinder','cylinderSphere']){
  const solid=arSolid({studio:{...defaults(),tool:'nested',nested}});
  assert.equal(solid.components.length,2);assert.ok(solid.faces.some(f=>f.arOuter));assert.ok(solid.faces.some(f=>!f.arOuter));
  const bytes=solidGLB(solid),v=new DataView(bytes.buffer),length=v.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(bytes.slice(20,20+length)));
  assert.ok(json.materials.some(m=>m.alphaMode==='BLEND'&&m.pbrMetallicRoughness.baseColorFactor[3]===.2));
  assert.ok(json.materials.some(m=>m.pbrMetallicRoughness.baseColorFactor[3]===1));
 }
});
test('integer angles and exact measures are the defaults; fixed framing preserves radius on screen',()=>{
 const base={...defaults(),shape:'cilindro',a:5.1,h:6.9,rx:0,ry:0,revolutionAngle:180};
 assert.equal(defaults().exact,true);assert.equal(defaults().showVertices,false);assert.equal(defaults().showMeasures,true);
 assert.equal(sanitizeStudio({...base,revolutionAngle:123.75}).revolutionAngle,124);
 const span=13.26;
 const polygon=s=>renderRevolution(s,true,span).match(/<polygon points="([^"]+)"/)[1].split(' ').map(p=>p.split(',').map(Number));
 const short=polygon(base),tall=polygon({...base,h:14.9});
 assert.ok(Math.abs((short[1][0]-short[0][0])-(tall[1][0]-tall[0][0]))<1e-6);
 assert.ok(Math.abs((tall[1][1]-tall[2][1])/(short[1][1]-short[2][1])-14.9/6.9)<1e-4);
});
test('full revolutions retain base rims without radial mesh seams',()=>{
 for(const [shape,frustum,count] of [['cilindro',false,144],['cone',false,72],['cone',true,144],['esfera',false,0]]){
  const s={...defaults(),shape,frustum,revolutionAngle:360};
  assert.equal(revolutionModel(s).edges.filter(e=>e.feature).length,count);
  assert.ok(!renderRevolution(s).includes('<polygon points='));
  assert.ok(renderRevolution(s,true).includes('<polygon points='));
 }
});
