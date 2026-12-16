import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,sanitizeStudio,comparison,comparisonDimensions,measures,VISIBLE_SHAPES,REVOLUTION_SHAPES,EXPERIENCES,slantData,heightFromSlant} from '../assets/geometry-workbench-model.js';
test('cube and sphere have fixed dimensions while adjustable experiments keep their reference radius',()=>{
 for(const shape of ['cubo','esfera'])for(const a of [.5,4,20]){
  const s=sanitizeStudio({...defaults(),shape,a,capHeight:99});assert.equal(s.a,10);assert.equal(s.capHeight,20);
 }
 for(const tool of ['nested'])assert.equal(sanitizeStudio({...defaults(),shape:'esfera',a:4,tool}).a,4);
 assert.equal(sanitizeStudio({...defaults(),shape:'regularPrism',a:7}).a,7);
});

test('comparison controls preserve independent appearance, view and regular bases through shared state',()=>{
 const s=sanitizeStudio({...defaults(),tool:'compare',shape:'regularPrism',n:3,second:'regularPyramid',secondN:6,secondRx:1,secondRy:-2,secondZoom:1.4,transparency:15,secondTransparency:75,outlineEdges:true,secondOutlineEdges:false});
 const right=comparison(s);assert.equal(right.n,6);assert.equal(right.rx,1);assert.equal(right.ry,-2);assert.equal(right.zoom,1.4);assert.equal(right.transparency,75);assert.equal(right.outlineEdges,true);assert.equal(s.n,3);assert.equal(s.transparency,15);assert.equal(s.outlineEdges,true);
 const legacy=sanitizeStudio({shape:'cone',rx:.7,ry:1.2,zoom:1.6,transparency:45,outlineEdges:false,n:4});assert.equal(legacy.secondRx,legacy.rx);assert.equal(legacy.secondRy,legacy.ry);assert.equal(legacy.secondZoom,legacy.zoom);assert.equal(legacy.secondTransparency,45);assert.equal(legacy.secondOutlineEdges,true);assert.equal(legacy.secondN,4);
 const bounded=sanitizeStudio({secondN:99,secondTransparency:1000,secondZoom:-4,secondRx:99});assert.equal(bounded.secondN,6);assert.equal(bounded.secondTransparency,85);assert.equal(bounded.secondZoom,.4);assert.equal(bounded.secondRx,Math.PI);
});
test('comparison fields show actual linked dimensions and distinguish editable values',()=>{
 for(const second of ['cubo','esfera','cilindro','cone','regularPrism','regularPyramid'])for(const link of ['none','radius','height','base','baseHeight','volume']){
  const s={...defaults(),shape:'regularPrism',a:5,h:8,second,link},t=comparison(s),fields=comparisonDimensions(s);
  for(const f of fields)assert.equal(f.value,t[{secondA:'a',secondH:'h',secondB:'b'}[f.key]]);
  if(link==='none')assert.ok(fields.every(f=>!f.calculated));
  if(link==='baseHeight')assert.ok(fields.every(f=>f.calculated));
 }
 const s={...defaults(),shape:'cubo',a:10,second:'cilindro',link:'baseHeight'},fields=comparisonDimensions(s);assert.ok(Math.abs(fields[0].value-10/Math.sqrt(Math.PI))<1e-7);assert.equal(fields[1].value,10);
 const independent={...s,link:'none',secondA:7,secondH:9};assert.equal(comparison(independent).a,7);assert.equal(comparison(independent).h,9);
});

test('shared scenes always use a 1.5 stroke after removing the thickness control',()=>{
 for(const lineWidth of [.5,1.5,3,5,99])assert.equal(sanitizeStudio({...defaults(),lineWidth}).lineWidth,1.5);
});

test('old comparison links become independent dimensions and contours remain enabled',()=>{
 for(const link of ['height','base','baseHeight','radius','volume']){
  const s=sanitizeStudio({...defaults(),tool:'compare',shape:'regularPrism',a:5,h:8,second:'cone',secondA:3,secondH:7,link,outlineEdges:false,secondOutlineEdges:false});
  const t=comparison(s);assert.equal(s.link,'none');assert.equal(t.a,3);assert.equal(t.h,7);assert.equal(t.outlineEdges,true);assert.equal(s.outlineEdges,true);
 }
 for(const second of ['cubo','esfera'])assert.equal(sanitizeStudio({...defaults(),tool:'compare',second,secondA:3}).secondA,10);
});
test('solid choices follow the classroom order and revolution only accepts round solids',()=>{
 assert.deepEqual(Object.keys(VISIBLE_SHAPES),['cubo','regularPrism','cilindro','regularPyramid','cone','esfera']);assert.deepEqual(Object.keys(REVOLUTION_SHAPES),['cilindro','cone','esfera']);
 for(const shape of Object.keys(VISIBLE_SHAPES))for(const motion of ['rotate','revolve']){const s=sanitizeStudio({...defaults(),tool:'revolution',shape,motion});assert.ok(Object.hasOwn(REVOLUTION_SHAPES,s.shape));}
});

test('revolution stays fixed for older scenes and experiences follow the requested classroom sequence',()=>{
 assert.deepEqual(Object.keys(EXPERIENCES),['platonic','pair','compare','slice','revolution','nested']);
 const s=sanitizeStudio({...defaults(),tool:'revolution',motion:'rotate',shape:'esfera',spherePart:'wedge'});assert.equal(s.motion,'revolve');assert.equal(s.spherePart,'whole');
 assert.equal(defaults().nested,'cylinderSphere');assert.equal(sanitizeStudio({nested:'invalid'}).nested,'cylinderSphere');
});
test('slant controls respect the right triangle for cones, regular pyramids and their frusta',()=>{
 for(const shape of ['cone','regularPyramid','piramide'])for(const n of [3,4,5,6])for(const a of [.5,4,20])for(const h of [.5,4,20])for(const frustum of [false,true]){
  const s={...defaults(),shape,n,a,h,frustum,top:a*.4},d=slantData(s),g=measures(s).g;
  assert.ok(Math.abs(d.g-g)<1e-9);assert.ok(Math.abs(Math.hypot(...d.p.map((x,i)=>x-d.q[i]))-g)<1e-9);assert.ok(Math.abs(heightFromSlant(s,g)-h)<1e-8);
  assert.ok(Math.abs(heightFromSlant(s,d.min)-.5)<1e-8);assert.ok(Math.abs(heightFromSlant(s,d.max)-20)<1e-8);
  assert.throws(()=>heightFromSlant(s,d.min-.01),RangeError);assert.throws(()=>heightFromSlant(s,d.max+.01),RangeError);assert.throws(()=>heightFromSlant(s,NaN),RangeError);
 }
 const cone={...defaults(),shape:'cone',a:3,h:9};assert.equal(heightFromSlant(cone,5),4);
 const pyramid={...defaults(),shape:'regularPyramid',n:4,a:6,h:9};assert.ok(Math.abs(heightFromSlant(pyramid,5)-4)<1e-9);
 const frustum={...defaults(),shape:'cone',a:5,top:2,frustum:true};assert.equal(heightFromSlant(frustum,5),4);
});

test('removed Cavalieri links fall back to the solid laboratory',()=>{assert.equal(sanitizeStudio({tool:'cavalieri'}).tool,'pair');});
