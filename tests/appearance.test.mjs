import test from 'node:test';
import assert from 'node:assert/strict';
import {appearance,faceColor,featureEdges} from '../assets/geometry-appearance.js';
import {defaults,model,sanitizeStudio} from '../assets/geometry-workbench-model.js';
import {renderSolid} from '../assets/geometry-workbench-render.js';
test('only geometric edges are shown, without face diagonals or curved tessellation',()=>{
 assert.equal(featureEdges(model(defaults()).faces).length,12);
 assert.equal(featureEdges(model({...defaults(),shape:'esfera'}).faces).length,0);
 const cylinder=featureEdges(model({...defaults(),shape:'cilindro'}).faces);assert.equal(cylinder.length,128);
});
test('appearance is bounded and persists through shared state',()=>{
 assert.deepEqual(appearance({palette:'invalid',solidColor:'url(x)',transparency:999}),{palette:'didactic',color:'#70a58a',transparency:85,edges:true});
 const s=sanitizeStudio({...defaults(),palette:'custom',solidColor:'#123abc',transparency:55,outlineEdges:false});assert.equal(s.palette,'custom');assert.equal(s.solidColor,'#123abc');assert.equal(s.transparency,55);assert.equal(s.outlineEdges,false);
 const svg=renderSolid(s);assert.ok(svg.includes('fill="#123abc"'));assert.ok(Math.abs(Number(svg.match(/fill-opacity="([^"]+)/)[1])-.396)<1e-8);assert.ok(!svg.includes('stroke-dasharray="5 5"'));
 assert.notEqual(faceColor({group:'base'},0,appearance()),faceColor({id:'side0'},0,appearance()));
});

test('curved lateral surfaces use a single didactic colour instead of mesh stripes',()=>{assert.equal(faceColor({id:'lateral'},0,appearance()),faceColor({id:'lateral'},33,appearance()));assert.equal(faceColor({smooth:true},1,appearance()),faceColor({smooth:true},45,appearance()));});
