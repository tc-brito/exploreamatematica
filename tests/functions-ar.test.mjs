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

test('Quick Look receives standard PBR materials instead of unsupported unlit meshes',()=>{
  const bytes=graphGLB(options),v=new DataView(bytes.buffer),length=v.getUint32(12,true);
  const json=JSON.parse(new TextDecoder().decode(bytes.slice(20,20+length)));
  assert.ok(!json.extensionsUsed?.includes('KHR_materials_unlit'));
  for(const material of json.materials){assert.ok(material.pbrMetallicRoughness);assert.equal(material.extensions?.KHR_materials_unlit,undefined);}
});
test('tube faces point outward and agree with their vertex normals for native AR',()=>{
  const bytes=graphGLB(options),v=new DataView(bytes.buffer),length=v.getUint32(12,true);
  const json=JSON.parse(new TextDecoder().decode(bytes.slice(20,20+length))),bin=bytes.slice(28+length);
  for(const primitive of json.meshes[0].primitives){
    const read=index=>{const a=json.accessors[index],b=json.bufferViews[a.bufferView];return new Float32Array(bin.buffer,bin.byteOffset+b.byteOffset,b.byteLength/4);};
    const p=read(primitive.attributes.POSITION),n=read(primitive.attributes.NORMAL);
    for(let i=0;i<p.length;i+=9){const a=[0,1,2].map(k=>p[i+3+k]-p[i+k]),b=[0,1,2].map(k=>p[i+6+k]-p[i+k]),cross=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];assert.ok(cross.reduce((sum,value,k)=>sum+value*n[i+k],0)>0);}
  }
});
