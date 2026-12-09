import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,sanitizeStudio,SHAPES} from '../assets/geometry-workbench-model.js';
import {renderSolid,faceName} from '../assets/geometry-workbench-render.js';
test('dimension overlays stay finite across solids and do not export faces or hidden answers',()=>{
 for(const shape of Object.keys(SHAPES))for(const key of ['a','b','h','top']){
  const s={...defaults(),shape,frustum:true,hideAnswers:true},svg=renderSolid(s,{dimensionOnly:key});
  assert.ok(svg.includes('dimension-highlight'));assert.ok(!/NaN|Infinity|data-face| = /.test(svg));
 }
 const svg=renderSolid({...defaults(),a:4.5},{dimensionOnly:'a'});assert.ok(svg.includes('4,5'));
});
test('obsolete proportion locking is disabled in shared state and face names agree',()=>{
 assert.equal(sanitizeStudio({...defaults(),lockProportions:true}).lockProportions,false);
 assert.equal(faceName({id:'base0',group:'base'}),'Base inferior');
 assert.equal(faceName({id:'side2',group:'lateral'}),'Lateral C');
 assert.ok(renderSolid(defaults()).includes('<title>Lateral C</title>'));
});

test('the default cube has no edge measurement while other solid measurements remain visible',()=>{
 assert.doesNotMatch(renderSolid({...defaults(),shape:'cubo',a:10,showMeasures:true}),/a = 10/);
 assert.match(renderSolid({...defaults(),shape:'cilindro',a:4,h:6,showMeasures:true}),/r = 4/);
});

test('slant annotations match the lateral segment and honor visible-measure settings',()=>{
 const s={...defaults(),shape:'cone',a:3,h:4,showMeasures:true};
 assert.match(renderSolid(s),/g = 5/);assert.match(renderSolid({...s,showMeasures:false},{dimensionOnly:'g'}),/g = 5/);assert.doesNotMatch(renderSolid(s,{dimensionOnly:'g'}),/g = 5/);
 assert.doesNotMatch(renderSolid({...s,measureG:false}),/g = 5/);assert.doesNotMatch(renderSolid({...s,hideAnswers:true}),/g = 5/);
});
