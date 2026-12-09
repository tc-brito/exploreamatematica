import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,sanitizeStudio} from '../assets/geometry-workbench-model.js';
import {referenceGeometry} from '../assets/geometry-reference.js';
import {renderSolid} from '../assets/geometry-workbench-render.js';
test('axes and grid preserve units, names, spacing and finite geometry through shared state',()=>{
 const s=sanitizeStudio({...defaults(),mode:'build',showAxes:true,showGrid:true,axisExtent:10,axisStep:2.5,axisX:'tempo',axisY:'altura',axisZ:'profundidade'}),r=referenceGeometry(s);
 assert.equal(r.axes.length,3);assert.equal(r.grid.length,18);assert.equal(r.axes[0].name,'tempo');assert.deepEqual(r.axes[0].q,[0,0,10]);assert.deepEqual(r.axes[1].q,[10,0,0]);assert.deepEqual(r.axes[2].q,[0,10,0]);
 for(const axis of r.axes)for(const tick of axis.ticks){assert.ok(tick.value%2.5===0);assert.ok(tick.p.every(Number.isFinite));}
 for(const line of r.grid)for(const p of line){assert.equal(p[1],0);assert.ok(p.every(v=>Math.abs(v)<=10));}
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
 const s={...defaults(),mode:'build',shape:'cubo',showLabels:false};
 const hidden=renderSolid(s);assert.ok(hidden.includes('data-point='));assert.ok(!hidden.includes('data-label='));
 const visible=renderSolid({...s,showLabels:true});assert.ok(visible.includes('data-label='));
});
