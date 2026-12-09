import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,constructionPoints,removeCreatedPoint} from '../assets/geometry-workbench-model.js';
test('deleting a created point removes dependencies and reindexes surviving constructions and labels',()=>{
 const s={...defaults(),points:[{p:[1,2,3],name:'P'},{p:[2,3,4],name:'Q'}]},n=constructionPoints({...s,points:[]}).length;
 s.segments=[{ids:[0,n]},{ids:[1,n+1]}];s.planes=[{ids:[0,1,n]}];s.angles=[{ids:[0,1,n+1]}];s.labels={[n]:{name:'P'},[n+1]:{name:'Q'}};
 assert.equal(removeCreatedPoint(s,0),true);assert.equal(s.points[0].name,'Q');assert.deepEqual(s.segments[0].ids,[1,n]);assert.equal(s.planes.length,0);assert.deepEqual(s.angles[0].ids,[0,1,n]);assert.equal(s.labels[n].name,'Q');assert.equal(removeCreatedPoint(s,10),false);
});
