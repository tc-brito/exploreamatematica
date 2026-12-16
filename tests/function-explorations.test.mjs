import test from 'node:test';
import assert from 'node:assert/strict';
import {derivativeAt,integrate,inverseOn,piecewise} from '../assets/function-explorations-math.js';
import {buildGraph} from '../assets/plot.js';
test('tangent slope rejects corners, undefined points and poles',()=>{
 assert.ok(Math.abs(derivativeAt(x=>x*x,3)-6)<1e-7);
 assert.ok(Math.abs(derivativeAt(Math.sin,.4)-Math.cos(.4))<1e-7);
 assert.throws(()=>derivativeAt(Math.abs,0));assert.throws(()=>derivativeAt(x=>1/x,0));
});
test('integrals distinguish signed result, geometric area and reversed limits',()=>{
 const a=integrate(x=>x,-1,1);assert.ok(Math.abs(a.signed)<1e-8);assert.ok(Math.abs(a.area-1)<1e-6);
 assert.ok(Math.abs(integrate(x=>x*x,0,3).signed-9)<1e-6);
 assert.ok(Math.abs(integrate(x=>x*x,3,0).signed+9)<1e-6);
 assert.ok(Math.abs(integrate(Math.sin,0,2*Math.PI).area-4)<1e-6);
 assert.throws(()=>integrate(x=>1/x,-1,1));assert.throws(()=>integrate(x=>1/(x-.123),-1,1));
});
test('inverse honors branch restriction and rejects non-monotone or undefined intervals',()=>{
 assert.throws(()=>inverseOn(x=>x*x,-3,3));assert.throws(()=>inverseOn(()=>2,0,3));assert.throws(()=>inverseOn(Math.log,-1,3));
 const pos=inverseOn(x=>x*x,0,5),neg=inverseOn(x=>x*x,-5,0);
 assert.ok(Math.abs(pos.fn(4)-2)<1e-9);assert.ok(Math.abs(neg.fn(4)+2)<1e-9);assert.ok(Number.isNaN(pos.fn(-1)));
});
test('piecewise distinguishes open endpoints, holes and overlapping closed endpoints',()=>{
 const p=piecewise([{expression:'-x',lo:-3,hi:0,left:true,right:false},{expression:'x+1',lo:0,hi:3,left:true,right:true}]);
 assert.equal(p.fn(0),1);assert.equal(p.fn(-1),1);assert.equal(p.fn(3),4);assert.ok(Number.isNaN(p.fn(4)));
 assert.throws(()=>piecewise([{expression:'x',lo:0,hi:1,left:true,right:true},{expression:'x',lo:1,hi:2,left:true,right:true}]));
 assert.throws(()=>piecewise([{expression:'x',lo:3,hi:1}]));
});
test('export preserves integral shading and open piecewise endpoints',()=>{
 const svg=buildGraph({xmin:-2,xmax:2,ymin:-2,ymax:2,curves:[],shading:[{points:[[0,0],[1,1],[1,0]],color:'#123456'}],graphMarks:[{x:1,y:1,open:true,color:'#123456'}]}).svg;
 assert.ok(svg.includes('fill-opacity=".18"'));assert.ok(svg.includes('fill="#fff" stroke="#123456"'));
});
test('shared exploration state restores bounded parameters and piece definitions',async()=>{
 const {sanitizeFunctions}=await import('../assets/function-math.js');
 const s=sanitizeFunctions({exploration:{mode:'pieces',selected:1,values:{n:500,expression:'x+1',showDerivative:true},parts:[{expression:'x*x',lo:0,hi:2,left:true,right:false}]}}).exploration;
 assert.equal(s.mode,'pieces');assert.equal(s.values.n,100);assert.equal(s.parts[0].right,false);
 const invalid=sanitizeFunctions({exploration:{mode:'bad',selected:999,values:{x:Infinity}}}).exploration;assert.equal(invalid.mode,'none');assert.equal(invalid.selected,null);assert.equal(invalid.values.x,1);
});
test('derivative results use four fixed decimal places and suppress negative zero',async()=>{
 const {fourDecimals}=await import('../assets/function-explorations-math.js');
 assert.equal(fourDecimals(0),'0,0000');assert.equal(fourDecimals(2),'2,0000');assert.equal(fourDecimals(1/3),'0,3333');assert.equal(fourDecimals(-.000001),'0,0000');assert.equal(fourDecimals(-2.34567),'-2,3457');
});

test('curve visibility survives shared state and rejects invalid keys',async()=>{
 const {explorationState}=await import('../assets/function-exploration-state.js');
 const state=explorationState({visibility:{'compose-fg':false,'compose-gf':true,'inverse-0':false,'bad-key':false,'tangent-0':'false'}});
 assert.deepEqual(state.visibility,{'compose-fg':false,'compose-gf':true,'inverse-0':false});
 assert.deepEqual(explorationState(state).visibility,state.visibility);
});
test('line styles are bounded and survive shared exploration state',async()=>{const {explorationState}=await import('../assets/function-exploration-state.js');const s=explorationState({styles:{'base-0':'solid','compose-fg':'dotted','inverse-0':'dashed','base-1':'invalid','bad':'solid'}});assert.deepEqual(s.styles,{'base-0':'solid','compose-fg':'dotted','inverse-0':'dashed'});assert.deepEqual(explorationState(s).styles,s.styles);});
