import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,sanitizeStudio,slantData,dimensionPair,solveDimensions,dimensionBounds,comparison,formatMeasure} from '../assets/geometry-workbench-model.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} != ${b}`);
test('any two independent dimensions recover the third for cones, pyramids and frusta',()=>{
 for(const shape of ['cone','regularPyramid','piramide'])for(const n of [3,4,5,6])for(const frustum of [false,true])for(const a of [2,6,18])for(const h of [.5,4,20]){
  const original={...defaults(),shape,n,frustum,a,h,top:a*.4},g=slantData(original).g;
  for(const drivers of [['a','h'],['a','g'],['h','g']]){
   const values={a,h,g},result=solveDimensions({...original,a:8,h:8},drivers,Object.fromEntries(drivers.map(k=>[k,values[k]])));
   near(result.a,a);near(result.h,h);near(result.g,g);
  }
 }
});
test('edit history chooses the dependent measure and rejects impossible triangles without mutation',()=>{
 let s={...defaults(),shape:'regularPyramid',a:6,h:4},drivers=dimensionPair(s.dimensionDrivers,'h');
 let result=solveDimensions(s,drivers,{h:8});Object.assign(s,result);
 drivers=dimensionPair(drivers,'g');result=solveDimensions(s,drivers,{g:10});near(result.a,12);near(result.h,8);
 Object.assign(s,result);drivers=dimensionPair(drivers,'a');result=solveDimensions(s,drivers,{a:16});near(result.h,6);near(result.g,10);
 Object.assign(s,result);drivers=dimensionPair(drivers,'h');result=solveDimensions(s,drivers,{h:12});near(result.g,Math.hypot(12,8));
 const before=structuredClone(s);assert.throws(()=>solveDimensions(s,['h','g'],{h:12,g:8}),RangeError);assert.deepEqual(s,before);
 assert.throws(()=>solveDimensions(s,['a','h'],{a:21}),RangeError);
});
test('slider bounds remain valid for every prospective pair and preserve selected dimensions on base changes',()=>{
 for(const shape of ['cone','regularPyramid'])for(const n of [3,4,5,6])for(const frustum of [false,true])for(const drivers of [['a','h'],['a','g'],['h','g']]){
  const s={...defaults(),shape,n,frustum,a:8,h:10,top:3,dimensionDrivers:drivers};
  for(const key of ['a','h','g']){
   const pair=dimensionPair(drivers,key),[min,max]=dimensionBounds(s,key,drivers);assert.ok(min<=max);
   for(const value of [min,(min+max)/2,max])assert.doesNotThrow(()=>solveDimensions(s,pair,{[key]:value}));
  }
 }
 const s={...defaults(),shape:'regularPyramid',n:4,a:6,h:4},g=slantData(s).g,result=solveDimensions({...s,n:6},['h','g'],{g});near(result.h,4);near(result.g,g);near(result.a,6/Math.sqrt(3));
});
test('driver pairs and square pyramid defaults survive scene sanitization and comparison',()=>{
 const s=sanitizeStudio({shape:'regularPyramid',tool:'compare',second:'regularPyramid',dimensionDrivers:['h','g'],secondDimensionDrivers:['a','g']});
 assert.equal(s.n,4);assert.equal(s.secondN,4);assert.deepEqual(s.dimensionDrivers,['h','g']);assert.deepEqual(comparison(s).dimensionDrivers,['a','g']);
 assert.deepEqual(sanitizeStudio({dimensionDrivers:['g','g']}).dimensionDrivers,['a','h']);
 const left=solveDimensions(s,['h','g'],{h:8,g:10}),right=solveDimensions(comparison(s),['a','g'],{a:6,g:5});near(left.a,12);near(right.h,4);
});
test('displayed dimensions use at most one decimal without rounding the geometry',()=>{
 const s={...defaults(),exact:false,shape:'regularPyramid',a:3.9,h:8},g=slantData(s).g;
 assert.equal(formatMeasure(8,s),'8');assert.equal(formatMeasure(g,s),'8,2');assert.equal(formatMeasure(3.95,s),'4');assert.notEqual(g,8.2);
 assert.equal(formatMeasure(Math.PI,{...s,exact:true},true),'1π');
});
