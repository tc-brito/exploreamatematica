import test from 'node:test';
import assert from 'node:assert/strict';
import { graphARScene, graphGLB } from '../assets/functions-ar-model.js';
import { graphGeometry } from '../assets/plot.js';
const options={xmin:-10,xmax:10,ymin:-6,ymax:6,width:1000,height:490,curves:[{fn:x=>x*x,color:'#2463eb',label:'f(x) = x²'}]};
test('AR curves remain in the visible graph window and use the plot proportions',()=>{
  const scene=graphARScene(options),curve=scene.groups[0],g=graphGeometry(options),height=g.H*.8/g.W;
  assert.ok(curve.lines.length>50);
  for(const {a,b} of curve.lines)for(const p of [a,b]){assert.ok(p.every(Number.isFinite));assert.ok(Math.abs(p[0])<=.400001);assert.ok(p[1]>=-1e-7&&p[1]<=height+1e-7);}
  assert.equal(curve.color,'#2463eb');assert.ok(scene.groups.some(g=>g.name==='Eixos e valores'));
});
test('AR does not connect reciprocal poles or restricted domains',()=>{
  const reciprocal=graphARScene({...options,curves:[{fn:x=>1/x,color:'#ff0000'}]}).groups[0];
  assert.ok(reciprocal.lines.length);
  assert.ok(reciprocal.lines.every(({a,b})=>a[0]*b[0]>=0));
  const domain=graphARScene({...options,curves:[{fn:x=>x,domainMin:1,domainMax:2,color:'#ff0000'}]}).groups[0];
  assert.ok(domain.lines.length);assert.ok(domain.lines.every(({a,b})=>a[0]>0&&b[0]>0));
});
test('AR rejects empty or invalid windows and wholly invisible curves',()=>{
  assert.throws(()=>graphARScene({...options,xmin:10}));assert.throws(()=>graphARScene({...options,curves:[]}));
  assert.throws(()=>graphARScene({...options,curves:[{fn:()=>NaN}]}));
  assert.throws(()=>graphARScene({...options,curves:[{fn:()=>100}]}));
});
test('graph GLB contains finite triangle geometry and self-contained aligned buffers',()=>{
  const bytes=graphGLB({...options,curves:[...options.curves,{fn:x=>Math.sin(x),color:'#ff0000',label:'g(x) = sen(x)'}]}),v=new DataView(bytes.buffer);
  assert.equal(v.getUint32(0,true),0x46546c67);assert.equal(v.getUint32(8,true),bytes.length);
  const length=v.getUint32(12,true),json=JSON.parse(new TextDecoder().decode(bytes.slice(20,20+length))),bin=bytes.slice(28+length);
  assert.equal(json.buffers[0].byteLength,bin.length);assert.equal(json.buffers[0].uri,undefined);
  assert.equal(json.meshes[0].primitives.length,4);
  for(const a of json.accessors){const view=json.bufferViews[a.bufferView];assert.equal(view.byteOffset%4,0);const data=new Float32Array(bin.buffer,bin.byteOffset+view.byteOffset,view.byteLength/4);assert.ok(data.every(Number.isFinite));assert.equal(a.count%3,0);}
  assert.equal(json.materials[1].pbrMetallicRoughness.baseColorFactor[0],1);
  assert.ok(json.meshes[0].primitives.every(p=>p.mode===4));
});
