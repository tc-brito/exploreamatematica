import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,sanitizeStudio} from '../assets/geometry-workbench-model.js';
import {referenceGeometry,referenceOrigin} from '../assets/geometry-reference.js';
import {renderSolid} from '../assets/geometry-workbench-render.js';
test('axes and grid preserve units, names, spacing and finite geometry through shared state',()=>{
 const s=sanitizeStudio({...defaults(),mode:'build',showAxes:true,showGrid:true,axisExtent:10,axisStep:2.5,axisX:'tempo',axisY:'altura',axisZ:'profundidade'}),r=referenceGeometry(s);
 assert.equal(r.axes.length,3);assert.equal(r.grid.length,18);assert.equal(r.axes[0].name,'tempo');assert.deepEqual(r.axes[0].q,r.origin.map((v,i)=>v+(i===2?10:0)));assert.deepEqual(r.axes[1].q,r.origin.map((v,i)=>v+(i===0?10:0)));assert.deepEqual(r.axes[2].q,r.origin.map((v,i)=>v+(i===1?10:0)));
 for(const axis of r.axes)for(const tick of axis.ticks){assert.ok(tick.value%2.5===0);assert.ok(tick.p.every(Number.isFinite));}
 for(const line of r.grid)for(const p of line){assert.equal(p[1],r.origin[1]);assert.ok(p.every((v,i)=>Math.abs(v-r.origin[i])<=10));}
 const svg=renderSolid(s);assert.ok(svg.includes('reference-grid'));assert.ok(svg.includes('reference-axis'));assert.ok(svg.includes('tempo'));
 const noRefs=renderSolid({...s,showAxes:false,showGrid:false});assert.ok(!noRefs.includes('reference-grid'));assert.ok(!noRefs.includes('reference-axis'));
 assert.ok(!renderSolid({...s,mode:'explore'}).includes('reference-grid'));
});
test('reference settings bound malformed shared inputs and escape axis names',()=>{
 const s=sanitizeStudio({mode:'build',showAxes:true,axisExtent:999,axisStep:-4,axisX:'<script>'});assert.equal(s.axisExtent,30);assert.equal(s.axisStep,.5);
 assert.ok(!renderSolid(s).includes('<script>'));assert.ok(renderSolid(s).includes('&lt;script&gt;'));
 assert.equal(sanitizeStudio({axisY:'   '}).axisY,'y');
});
test('vertex letters follow the label toggle while construction points remain selectable',()=>{
 const s={...defaults(),mode:'build',shape:'cubo',showLabels:false,showVertices:true};
 const hidden=renderSolid(s);assert.ok(hidden.includes('data-point='));assert.ok(!hidden.includes('data-label='));
 const visible=renderSolid({...s,showLabels:true});assert.ok(visible.includes('data-label='));
});
test('XY camera projects X rightwards and Y upwards with the vertical Z axis perpendicular to the view',async()=>{
 const {project}=await import('../assets/geometry-workbench-render.js');
 const s={...defaults(),rx:Math.PI/2,ry:Math.PI/2},axes=referenceGeometry({...s,showAxes:true}).axes,at=project(s,axes.flatMap(a=>[a.p,a.q])).at,o=at([0,0,0]);
 const x=at([0,0,1]),y=at([1,0,0]),z=at([0,1,0]);
 assert.ok(x[0]>o[0]);assert.ok(Math.abs(x[1]-o[1])<1e-7);assert.ok(y[1]<o[1]);assert.ok(Math.abs(y[0]-o[0])<1e-7);assert.ok(Math.hypot(z[0]-o[0],z[1]-o[1])<1e-7);
});
test('radical dimensions retain actual geometry and format their coefficients',async()=>{
 const {formatMeasure,slantData}=await import('../assets/geometry-workbench-model.js');
 for(const n of [2,3]){const s=sanitizeStudio({...defaults(),shape:'regularPyramid',a:10*Math.sqrt(n),h:6,radicalA:n});assert.equal(formatMeasure(s.a,s),'10√'+n);assert.ok(Math.abs(s.a-10*Math.sqrt(n))<1e-9);assert.ok(Number.isFinite(slantData(s).g));}
 const s=sanitizeStudio({hiddenEdges:false,measureB:true});assert.equal(s.hiddenEdges,true);assert.equal(s.measureB,false);
 const svg=renderSolid({...defaults(),shape:'regularPrism',showMeasures:true,measureG:false});assert.ok(!svg.includes('ap ='));
});
test('radicals in solid annotations include an SVG overbar that survives vector and raster export',async()=>{
 const {radicalSVG}=await import('../assets/geometry-workbench-render.js');
 assert.ok(radicalSVG('h = 6√3').includes('text-decoration="overline"'));assert.ok(radicalSVG('<script>√2').includes('&lt;script&gt;'));
 const svg=renderSolid({...defaults(),shape:'regularPrism',a:10,h:6*Math.sqrt(3),radicalH:3,showMeasures:true});assert.ok(svg.includes('6√<tspan'));assert.ok(svg.includes('>3</tspan>'));
});

test('build references sit on the solid base with the requested origin',async()=>{
 const {constructionPoints}=await import('../assets/geometry-workbench-model.js');
 for(const shape of ['cubo','regularPrism','regularPyramid','cilindro','cone','esfera']){
 const s={...defaults(),mode:'build',shape,showGrid:true,showAxes:true};const origin=referenceOrigin(s);
 assert.deepEqual(origin,shape==='esfera'?[0,0,0]:['cone','cilindro'].includes(shape)?[0,-s.h/2,0]:constructionPoints(s)[0]);
 assert.ok(referenceGeometry(s).grid.flat().every(p=>p[1]===origin[1]));
 }
});

test('selected origin follows the chosen vertex or base center and survives sanitization',async()=>{
 const {constructionPoints}=await import('../assets/geometry-workbench-model.js');
 for(const shape of ['cubo','regularPrism','regularPyramid']){
 const s={...defaults(),mode:'build',shape};
 for(const axisOrigin of ['0','2','base']){const saved=sanitizeStudio({...s,axisOrigin});assert.equal(saved.axisOrigin,axisOrigin);assert.deepEqual(referenceOrigin(saved),axisOrigin==='base'?[0,-(shape==='cubo'?saved.a:saved.h)/2,0]:constructionPoints(saved)[+axisOrigin]);}
 }
});

test('vertex coordinates follow the selected origin and can be hidden independently',()=>{
 const s={...defaults(),mode:'build',shape:'cubo',a:10,showLabels:true,showVertexCoordinates:true,axisOrigin:'0'};
 const svg=renderSolid(s);assert.ok(svg.includes('A (0; 0; 0)'));
 const moved=renderSolid({...s,axisOrigin:'2'});assert.ok(moved.includes('C (0; 0; 0)'));assert.ok(!moved.includes('A (0; 0; 0)'));
 assert.ok(!renderSolid({...s,showVertexCoordinates:false}).includes('A ('));
 assert.equal(sanitizeStudio(s).showVertexCoordinates,true);
});

test('dragged vertex coordinate offsets survive dimension and origin changes',()=>{
 const s={...defaults(),mode:'build',shape:'regularPyramid',showVertexCoordinates:true,triangleLabels:{coord0:{dx:74,dy:-42}}};
 for(const changes of [{a:12,h:9},{axisOrigin:'2'},{axisOrigin:'base'},{showVertexCoordinates:false}]){
 const saved=sanitizeStudio({...s,...changes});assert.deepEqual(saved.triangleLabels.coord0,{dx:74,dy:-42});
 if(saved.showVertexCoordinates){const svg=renderSolid(saved);assert.ok(svg.includes('data-triangle-label="coord0" data-triangle-dx="74" data-triangle-dy="-42"'));}
 }
});
