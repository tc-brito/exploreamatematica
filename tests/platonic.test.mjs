import test from 'node:test';
import assert from 'node:assert/strict';
import {PLATONIC_NAMES,platonicModel,platonicMeasures} from '../assets/geometry-platonic.js';
import {defaults,sanitizeStudio,VISIBLE_SHAPES} from '../assets/geometry-workbench-model.js';
import {renderSolid} from '../assets/geometry-workbench-render.js';
import {arSolid,solidGLB} from '../assets/geometry-ar-model.js';
test('five Platonic solids have regular congruent faces, unit edges, closed topology and Euler relation',()=>{
 const expected={tetraedro:[4,6,4,3],cubo:[8,12,6,4],octaedro:[6,12,8,3],dodecaedro:[20,30,12,5],icosaedro:[12,30,20,3]};
 for(const shape of Object.keys(PLATONIC_NAMES)){
  const m=platonicModel(shape,3),[V,E,F,N]=expected[shape];assert.deepEqual([m.vertices.length,m.edges.length,m.faces.length],[V,E,F]);assert.equal(V-E+F,2);
  for(const edge of m.edges){assert.equal(edge.faces.length,2);assert.ok(Math.abs(Math.hypot(...m.vertices[edge.a].map((x,i)=>x-m.vertices[edge.b][i]))-3)<1e-7);}
  for(const f of m.faces)assert.equal(f.points.length,N);
  const metrics=platonicMeasures(shape,3),scaled=platonicMeasures(shape,6);assert.ok(metrics.volume>0);assert.ok(Math.abs(scaled.volume/metrics.volume-8)<1e-7);assert.ok(Math.abs(scaled.area/metrics.area-4)<1e-7);
  const s={...defaults(),tool:'platonic',shape,a:3};assert.equal(sanitizeStudio(s).tool,'platonic');assert.ok(!/NaN|Infinity/.test(renderSolid(s)));assert.ok(solidGLB(arSolid({studio:s})).length>100);
 }
 assert.equal(VISIBLE_SHAPES.prisma,undefined);assert.equal(VISIBLE_SHAPES.piramide,undefined);
});
test('cap uses its base radius and complete sphere has spatial reference circles',()=>{
 const s={...defaults(),shape:'esfera',spherePart:'cap',a:2.2,capHeight:.65},svg=renderSolid(s),hover=renderSolid(s,{dimensionOnly:'a'});
 assert.ok(svg.includes('r = 1,561'));assert.ok(!svg.includes('R = 2,2'));assert.ok(!hover.includes('r = 2,2'));
 const full=renderSolid({...s,spherePart:'whole'});assert.ok(full.includes('class="sphere-reference"'));assert.ok(!renderSolid({...s,spherePart:'whole',outlineEdges:false}).includes('class="sphere-reference"'));
});
test('Platonic study uses a fixed edge in shared state and AR',()=>{
 for(const shape of Object.keys(PLATONIC_NAMES))for(const a of [.5,16,20]){
  const s=sanitizeStudio({...defaults(),tool:'platonic',shape,a});assert.equal(s.a,10);assert.equal(s.showMeasures,false);
  const ar=arSolid({studio:{...s,a:19}});const p=ar.faces[0].points;assert.ok(Math.abs(Math.hypot(...p[0].map((v,i)=>v-p[1][i]))-10)<1e-7);
 }
 assert.equal(PLATONIC_NAMES.cubo,'Cubo · Hexaedro');
});
