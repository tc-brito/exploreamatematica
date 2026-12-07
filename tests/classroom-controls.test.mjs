import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,sanitizeStudio} from '../assets/geometry-workbench-model.js';
test('cube and sphere have fixed dimensions while adjustable experiments keep their reference radius',()=>{
 for(const shape of ['cubo','esfera'])for(const a of [.5,4,20]){
  const s=sanitizeStudio({...defaults(),shape,a,capHeight:99});assert.equal(s.a,10);assert.equal(s.capHeight,20);
 }
 for(const tool of ['nested','cavalieri'])assert.equal(sanitizeStudio({...defaults(),shape:'esfera',a:4,tool}).a,4);
 assert.equal(sanitizeStudio({...defaults(),shape:'regularPrism',a:7}).a,7);
});
