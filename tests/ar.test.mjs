import test from 'node:test';
import assert from 'node:assert/strict';
import {solidGLB,arSolid,AR_UNIT_METERS} from '../assets/geometry-ar-model.js';
import {defaults,SHAPES,model,sanitizeStudio} from '../assets/geometry-workbench-model.js';
import {defaultGeometry,area3D} from '../assets/geometry-model.js';
function parse(bytes){const v=new DataView(bytes.buffer);assert.equal(v.getUint32(0,true),0x46546c67);assert.equal(v.getUint32(4,true),2);assert.equal(v.getUint32(8,true),bytes.length);const len=v.getUint32(12,true);assert.equal(len%4,0);assert.equal(v.getUint32(16,true),0x4e4f534a);const json=JSON.parse(new TextDecoder().decode(bytes.slice(20,20+len))),at=20+len;assert.equal(v.getUint32(at+4,true),0x004e4942);const bin=bytes.slice(at+8);assert.equal(bin.length,json.buffers[0].byteLength);assert.equal(v.getUint32(at,true),bin.length);return{json,bin};}
test('AR exports finite aligned GLBs for all solids, bases and frusta without external resources',()=>{
 for(const shape of Object.keys(SHAPES))for(const frustum of [false,true])for(const n of [3,5,6]){
  const solid=arSolid({studio:{...defaults(),shape,frustum,n}}),{json,bin}=parse(solidGLB(solid));
  assert.equal(json.buffers[0].uri,undefined);assert.equal(json.images,undefined);
  for(const a of json.accessors.filter((v,i,all)=>all.findIndex(x=>x.bufferView===v.bufferView)===i)){const v=json.bufferViews[a.bufferView];assert.equal(v.byteOffset%4,0);assert.ok(v.byteOffset+v.byteLength<=bin.length);const data=new Float32Array(bin.buffer,bin.byteOffset+v.byteOffset,v.byteLength/4);assert.ok([...data].every(Number.isFinite));if(a.bufferView===1)for(let i=0;i<data.length;i+=3)assert.ok(Math.abs(Math.hypot(...data.slice(i,i+3))-1)<1e-6);}
  assert.equal(json.accessors[0].count%3,0);assert.equal(json.accessors[0].min[1],0);assert.ok(json.accessors[0].max[1]>0);
 }
});
test('AR uses current dimensions in metres and preserves shape ratios',()=>{
 const s={...defaults(),shape:'prisma',a:8,b:3,h:6},get=x=>parse(solidGLB(arSolid({studio:x}))).json.accessors[0];const a=get(s),extent=a.max.map((x,i)=>x-a.min[i]);[8,6,3].forEach((x,i)=>assert.ok(Math.abs(extent[i]-x*AR_UNIT_METERS)<1e-6));const b=get({...s,a:16});assert.ok(Math.abs((b.max[0]-b.min[0])/extent[0]-2)<1e-6);
});
test('AR triangles conserve surface area, including regular bases and frusta',()=>{
 for(const shape of ['cubo','prisma','regularPrism','regularPyramid','cone']){
  const s=sanitizeStudio({...defaults(),shape,frustum:true}),solid=arSolid({studio:s}),{json,bin}=parse(solidGLB(solid)),v=json.bufferViews[0],p=new Float32Array(bin.buffer,bin.byteOffset+v.byteOffset,v.byteLength/4);let area=0;
  for(let i=0;i<p.length;i+=9)area+=area3D([[...p.slice(i,i+3)],[...p.slice(i+3,i+6)],[...p.slice(i+6,i+9)]]);
  const expected=model(s).faces.reduce((a,f)=>a+area3D(f.points),0)*AR_UNIT_METERS**2;assert.ok(Math.abs(area-expected)<1e-6);
 }
});
test('AR supports legacy solids and sphere parts without changing the laboratory state',()=>{
 for(const type of ['cubo','cone','piramide','esfera'])for(const part of ['whole','cap','wedge']){const s={...defaultGeometry(),type,part,frustum:true,view:'net',studio:{tool:'legacy'}};parse(solidGLB(arSolid(s)));assert.equal(s.view,'net');}
 assert.throws(()=>solidGLB({faces:[],name:'vazio'}));assert.throws(()=>solidGLB({faces:[{points:[[NaN,0,0]]}],name:'inválido'}));
});

test('AR exports both inscribed and circumscribed solids in one aligned scene',()=>{
 for(const nested of ['sphereCube','coneCylinder','cylinderSphere']){
  const s={...defaults(),tool:'nested',nested,a:4,h:6,nestedRatio:.7},solid=arSolid({studio:s}),{json}=parse(solidGLB(solid));assert.ok(/inscrit/.test(solid.name));const a=json.accessors[0];const expected=nested==='sphereCube'?8:nested==='coneCylinder'?6:8;assert.ok(Math.abs(a.max[1]-expected*AR_UNIT_METERS)<1e-6);
 }
});

test('Cavalieri AR uses the first displayed solid and its actual height',()=>{
 const s={...defaults(),shape:'cubo',tool:'cavalieri',a:4,h:7,b:3};
 for(const cavalieri of ['shear','cone']){const solid=arSolid({studio:{...s,cavalieri}}),a=parse(solidGLB(solid)).json.accessors[0];assert.equal(solid.name,cavalieri==='cone'?'Cilindro':'Prisma retangular');assert.ok(Math.abs(a.max[1]-7*AR_UNIT_METERS)<1e-6);}
});
test('AR opacity uses native blend materials while edge tubes stay opaque',()=>{
 const solid=arSolid({studio:{...defaults(),transparency:65,palette:'blue',outlineEdges:true}}),{json}=parse(solidGLB(solid));
 const surface=json.materials.filter(m=>m.name!=='Arestas'),edge=json.materials.find(m=>m.name==='Arestas');assert.ok(surface.length);surface.forEach(m=>{assert.equal(m.alphaMode,'BLEND');assert.ok(Math.abs(m.pbrMetallicRoughness.baseColorFactor[3]-.35)<1e-7);});assert.ok(edge);assert.equal(edge.pbrMetallicRoughness.baseColorFactor[3],1);
 assert.ok(json.meshes[0].primitives.every(p=>p.mode===4));
 const without=parse(solidGLB(arSolid({studio:{...defaults(),outlineEdges:false}}))).json;assert.ok(!without.materials.some(m=>m.name==='Arestas'));
});
