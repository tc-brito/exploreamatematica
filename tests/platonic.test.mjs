import test from 'node:test';
import assert from 'node:assert/strict';
import {PLATONIC_NAMES,platonicModel,platonicMeasures} from '../assets/geometry-platonic.js';
import {defaults,sanitizeStudio,VISIBLE_SHAPES,model} from '../assets/geometry-workbench-model.js';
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
 assert.ok(svg.includes('>r</text>'));assert.ok(!svg.includes('R = 2,2'));assert.ok(!hover.includes('r = 2,2'));
 const full=renderSolid({...s,spherePart:'whole'});assert.ok(full.includes('class="sphere-reference '));assert.ok(renderSolid({...s,spherePart:'whole',outlineEdges:false}).includes('class="sphere-reference '));
});
test('Platonic study uses a fixed edge in shared state and AR',()=>{
 for(const shape of Object.keys(PLATONIC_NAMES))for(const a of [.5,16,20]){
  const s=sanitizeStudio({...defaults(),tool:'platonic',shape,a});assert.equal(s.a,10);assert.equal(s.showMeasures,false);
  const ar=arSolid({studio:{...s,a:19}});const p=ar.faces[0].points;assert.ok(Math.abs(Math.hypot(...p[0].map((v,i)=>v-p[1][i]))-10)<1e-7);
 }
 assert.equal(PLATONIC_NAMES.cubo,'Cubo · Hexaedro');
});

test('truncated Platonic solids have regular edges, closed topology and reduced volume',()=>{
 const expected={tetraedro:[12,18,8],cubo:[24,36,14],octaedro:[24,36,14],dodecaedro:[60,90,32],icosaedro:[60,90,32]};
 for(const [shape,[V,E,F]]of Object.entries(expected)){
 const m=platonicModel(shape,10,true);assert.equal(m.vertices.length,V);assert.equal(m.edges.length,E);assert.equal(m.faces.length,F);assert.equal(V-E+F,2);
 const lengths=m.edges.map(e=>Math.hypot(...m.vertices[e.a].map((v,i)=>v-m.vertices[e.b][i])));assert.ok(Math.max(...lengths)-Math.min(...lengths)<1e-7);assert.ok(m.edges.every(e=>e.faces.length===2));
 const original=platonicMeasures(shape,10),cut=platonicMeasures(shape,10,true);assert.ok(cut.volume>0&&cut.volume<original.volume);
 const saved=sanitizeStudio({...defaults(),tool:'platonic',shape,truncate:true});assert.equal(saved.truncate,true);assert.equal(model(saved).faces.length,F);
 }
});

test('progressive truncation updates topology and nets preserve areas without overlap',async()=>{
 const {platonicNet,polygonsOverlap}=await import('../assets/geometry-platonic-net.js');
 const area=f=>f.points.slice(1,-1).reduce((sum,p,i)=>{const a=f.points[0],b=f.points[i+2],u=p.map((v,j)=>v-a[j]),v=b.map((v,j)=>v-a[j]);return sum+Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2;},0);
 for(const shape of Object.keys(PLATONIC_NAMES))for(const truncation of [0,1,25,50,100]){
 const s=sanitizeStudio({...defaults(),tool:'platonic',shape,truncate:true,truncation,platonicNet:true}),m=model(s),net=platonicNet(m);
 assert.equal(s.truncation,truncation);assert.equal(s.platonicNet,true);assert.equal(net.faces.length,m.faces.length);assert.ok(net.vertices.every(p=>p[1]===0));
 net.faces.forEach((f,i)=>assert.ok(Math.abs(area(f)-area(m.faces[i]))<1e-6));
 for(let i=0;i<net.faces.length;i++)for(let j=i+1;j<net.faces.length;j++)assert.ok(!polygonsOverlap(net.faces[i].points.map(p=>[p[0],p[2]]),net.faces[j].points.map(p=>[p[0],p[2]])));
 if(truncation===0)assert.equal(m.faces.length,platonicModel(shape,10).faces.length);
 }
});

test('Platonic nets open through rigid hinges without changing truncation or face lengths',async()=>{
 const {platonicUnfold}=await import('../assets/geometry-platonic-net.js');
 for(const shape of Object.keys(PLATONIC_NAMES))for(const truncation of [0,.5,1]){
 const m=platonicModel(shape,10,truncation);
 for(const opening of [0,25,50,75,100]){
 const unfolded=platonicUnfold(m,opening);assert.equal(unfolded.faces.length,m.faces.length);
 for(let i=0;i<m.faces.length;i++){const original=m.faces[i].points,points=unfolded.faces[i].points;for(let j=0;j<points.length;j++)for(let k=j+1;k<points.length;k++)assert.ok(Math.abs(Math.hypot(...points[j].map((v,d)=>v-points[k][d]))-Math.hypot(...original[j].map((v,d)=>v-original[k][d])))<1e-6);}
 for(const [child,{parent,a,b}]of unfolded.hinges)for(const vertex of [a,b]){const p=unfolded.faces[parent].points[m.faces[parent].indices.indexOf(vertex)],q=unfolded.faces[child].points[m.faces[child].indices.indexOf(vertex)];assert.ok(Math.hypot(...p.map((v,i)=>v-q[i]))<1e-6);}
 if(opening===100)assert.ok(unfolded.vertices.every(p=>Math.abs(p[1])<1e-7));
 }
 }
 const s=sanitizeStudio({...defaults(),tool:'platonic',truncate:true,truncation:42,platonicOpening:27});assert.equal(s.truncation,42);assert.equal(s.platonicOpening,27);
});

test('automatic opening reverses at both ends and preserves bounded continuous movement',async()=>{
 const {advancePlatonicOpening}=await import('../assets/geometry-platonic-net.js');
 let value=100,direction=-1,reachedClosed=false,reachedOpen=false;
 for(let i=0;i<410;i++){const next=advancePlatonicOpening(value,direction,50);assert.ok(next.value>=0&&next.value<=100);assert.ok(Math.abs(next.value-value)<=1.00001);if(next.value===0)reachedClosed=true;if(reachedClosed&&next.value===100)reachedOpen=true;value=next.value;direction=next.direction;}
 assert.ok(reachedClosed&&reachedOpen);assert.deepEqual(advancePlatonicOpening(99,1,100),{value:99,direction:-1});
});
