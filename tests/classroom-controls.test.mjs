import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,sanitizeStudio,comparison,comparisonDimensions,measures} from '../assets/geometry-workbench-model.js';
test('cube and sphere have fixed dimensions while adjustable experiments keep their reference radius',()=>{
 for(const shape of ['cubo','esfera'])for(const a of [.5,4,20]){
  const s=sanitizeStudio({...defaults(),shape,a,capHeight:99});assert.equal(s.a,10);assert.equal(s.capHeight,20);
 }
 for(const tool of ['nested','cavalieri'])assert.equal(sanitizeStudio({...defaults(),shape:'esfera',a:4,tool}).a,4);
 assert.equal(sanitizeStudio({...defaults(),shape:'regularPrism',a:7}).a,7);
});

test('comparison controls preserve independent appearance, view and regular bases through shared state',()=>{
 const s=sanitizeStudio({...defaults(),tool:'compare',shape:'regularPrism',n:3,second:'regularPyramid',secondN:6,secondRx:1,secondRy:-2,secondZoom:1.4,transparency:15,secondTransparency:75,outlineEdges:true,secondOutlineEdges:false});
 const right=comparison(s);assert.equal(right.n,6);assert.equal(right.rx,1);assert.equal(right.ry,-2);assert.equal(right.zoom,1.4);assert.equal(right.transparency,75);assert.equal(right.outlineEdges,false);assert.equal(s.n,3);assert.equal(s.transparency,15);assert.equal(s.outlineEdges,true);
 const legacy=sanitizeStudio({shape:'cone',rx:.7,ry:1.2,zoom:1.6,transparency:45,outlineEdges:false,n:4});assert.equal(legacy.secondRx,legacy.rx);assert.equal(legacy.secondRy,legacy.ry);assert.equal(legacy.secondZoom,legacy.zoom);assert.equal(legacy.secondTransparency,45);assert.equal(legacy.secondOutlineEdges,false);assert.equal(legacy.secondN,4);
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
