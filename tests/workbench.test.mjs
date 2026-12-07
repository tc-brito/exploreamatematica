import test from 'node:test';
import assert from 'node:assert/strict';
import {reorderScenes,defaults,sanitizeStudio,model,measures,comparison,mobileSection,planeThrough,section,area3D,constructionPoints,angleAt,relation,formatMeasure,readLesson} from '../assets/geometry-workbench-model.js';
import {renderSolid,renderSection} from '../assets/geometry-workbench-render.js';
const near=(a,b,tolerance=1e-7)=>assert.ok(Math.abs(a-b)<tolerance,`${a} != ${b}`);
test('all polygonal nets preserve each corresponding face area, including regular bases and frusta',()=>{
 for(const shape of ['cubo','prisma','piramide','regularPrism','regularPyramid'])for(const n of [3,4,5,6])for(const frustum of [false,true]){
 const s={...defaults(),shape,n,frustum},closed=model(s),net=model(s,true),areas=x=>Object.fromEntries(x.faces.map(f=>[f.id,area3D(f.points)]));const a=areas(closed),b=areas(net);assert.deepEqual(Object.keys(a).sort(),Object.keys(b).sort());for(const k in a)near(a[k],b[k]);near(Object.values(a).reduce((a,b)=>a+b),measures(s).area);
 }
});
test('cube sections include square, regular hexagon, and degenerate supporting cuts',()=>{
 const s=defaults();let c=mobileSection(s);assert.equal(c.points.length,4);near(c.area,16);
 c=mobileSection({...s,tilt:Math.acos(1/Math.sqrt(3))*180/Math.PI,azimuth:45});assert.equal(c.points.length,6);near(c.area,12*Math.sqrt(3));
 const m=model(s);c=section(m.faces,[1/Math.sqrt(3),1/Math.sqrt(3),1/Math.sqrt(3)],2*Math.sqrt(3));near(c.area,0);
 c=mobileSection({...s,offset:1});near(c.area,16);
});
test('comparison constraints preserve height, base, volume, and same base plus height',()=>{
 for(const shape of ['cubo','prisma','piramide','regularPrism','regularPyramid','cilindro','cone'])for(const second of ['prisma','regularPrism','regularPyramid','cilindro','cone','cubo'])for(const link of ['height','base','baseHeight','volume']){
 const s={...defaults(),shape,second,link},a=measures(s),b=measures(comparison(s));if(['height','baseHeight'].includes(link))near(a.height,b.height);if(['base','baseHeight'].includes(link))near(a.base,b.base);if(link==='volume')near(a.volume,b.volume);
 }
});
test('similarity applies k squared and cubed to all solids and frusta',()=>{
 for(const shape of Object.keys({cubo:1,prisma:1,piramide:1,regularPrism:1,regularPyramid:1,cilindro:1,cone:1,esfera:1})){
 const s={...defaults(),shape,frustum:true},k=2.3,a=measures(s),b=measures({...s,a:s.a*k,b:s.b*k,h:s.h*k,top:s.top*k});near(b.area,a.area*k*k);near(b.volume,a.volume*k**3);
 }
});
test('Cavalieri shear preserves all sampled areas with exact base area',()=>{
 const s={...defaults(),shape:'prisma'},m=model(s);const shear=p=>[p[0]+3*(p[1]/s.h+.5),p[1],p[2]],fs=m.faces.map(f=>({...f,points:f.points.map(shear)}));
 for(const t of [0,.1,.37,.7,1])near(section(fs,[0,1,0],-s.h/2+t*s.h).area,s.a*s.b);
});
test('construction validates collinearity, measures angles, rejects skew perpendicular directions',()=>{
 assert.throws(()=>planeThrough([[0,0,0],[1,0,0],[2,0,0]]));near(angleAt([1,0,0],[0,0,0],[0,1,0]),90);
 assert.equal(relation([0,0,0],[1,0,0],[0,0,0],[0,1,0]),'⊥');assert.equal(relation([0,0,0],[1,0,0],[0,0,1],[0,1,1]),'');
 assert.equal(formatMeasure(Math.sqrt(32),{...defaults(),exact:true}),'4√2');assert.equal(formatMeasure(16*Math.PI,{...defaults(),exact:true},true),'16π');
});
test('scene file schema bounds malicious/invalid content and preserves labels',()=>{
 assert.throws(()=>readLesson({}));assert.throws(()=>readLesson({format:'explore-geometria',version:1,scenes:[{}]}));
 const raw={...defaults(),a:Infinity,n:200,labels:{0:{name:'A<&',dx:999}},segments:[{ids:[0,1],name:'d',ends:'arrow'}]};const s=sanitizeStudio(raw);assert.equal(s.a,10);assert.equal(s.n,6);assert.equal(s.labels[0].dx,180);assert.equal(s.segments[0].ends,'arrow');
 const loaded=readLesson({format:'explore-geometria',version:1,scenes:[{title:'Cena',phase:'Hipótese',state:raw}]});assert.equal(loaded.length,1);
 const svg=renderSolid({...s,mode:'figure',showLabels:true});assert.ok(svg.includes('A&lt;&amp;'));assert.ok(!svg.includes('NaN'));
});
test('all shapes render finite solid and net coordinates',()=>{
 for(const shape of ['cubo','prisma','piramide','regularPrism','regularPyramid','cilindro','cone','esfera'])for(const frustum of [true,false]){
 const s={...defaults(),shape,frustum,showLabels:true,showMeasures:true};assert.ok(!/NaN|Infinity/.test(renderSolid(s)));if(shape!=='esfera')assert.ok(!/NaN|Infinity/.test(renderSolid(s,{net:true})));assert.ok(!/NaN|Infinity/.test(renderSection(mobileSection(s),s)));
 }
});
test('legacy movement scenes survive portable serialization without recursive studio state',()=>{
 const scenes=readLesson({format:'explore-geometria',version:1,scenes:[{title:'Meia volta',phase:'Experimento',state:{...defaults(),tool:'legacy',legacy:{type:'cone',view:'revolution',revolution:180,studio:{ignored:true}}}}]});
 assert.equal(scenes[0].state.legacy.revolution,180);assert.equal(scenes[0].state.legacy.view,'revolution');assert.equal(scenes[0].state.legacy.studio,undefined);
 const s=sanitizeStudio({points:[null],segments:[null],angles:[{ids:[0,1,2]}]});assert.equal(s.points.length,0);assert.equal(s.segments.length,0);
});

test('hidden section answers use side identifiers without leaking lengths',()=>{
 const s={...defaults(),hideAnswers:true},svg=renderSection(mobileSection(s),s);
 const texts=[...svg.matchAll(/<text[^>]*>(.*?)<\/text>/g)].map(m=>m[1]);assert.deepEqual(texts,['ℓ1','ℓ2','ℓ3','ℓ4']);
});
test('scene reorder keeps active identity and previous/next navigation correct',()=>{
 const scenes=[{title:'A'},{title:'B'},{title:'C'}];let cursor=reorderScenes(scenes,1,0,1);
 assert.equal(cursor,0);assert.equal(scenes[cursor].title,'B');assert.equal(scenes[cursor+1].title,'A');
 cursor=reorderScenes(scenes,1,0,cursor);assert.equal(cursor,1);assert.equal(scenes[cursor].title,'B');
 assert.equal(reorderScenes(scenes,-1,0,cursor),1);
});
test('unfolding slider conserves each face area from closed to fully open',()=>{
 for(const shape of ['cubo','prisma','piramide','regularPrism','regularPyramid','cilindro','cone'])for(const n of [3,4,5,6])for(const frustum of [false,true]){
  const s={...defaults(),shape,n,frustum},full=model(s,true,100);
  for(const opening of [0,25,50,75,100]){
   const current=model(s,true,opening);assert.equal(current.faces.length,full.faces.length);
   current.faces.forEach((f,i)=>{assert.ok(f.points.flat().every(Number.isFinite));near(area3D(f.points),area3D(full.faces[i].points),.015);});
   if(opening===100)assert.ok(current.vertices.every(p=>Math.abs(p[1])<1e-7));
  }
 }
});
test('unfolding position survives scene and shared state sanitization',()=>{
 assert.equal(sanitizeStudio({netOpening:37}).netOpening,37);assert.equal(sanitizeStudio({netOpening:300}).netOpening,100);assert.equal(sanitizeStudio({netOpening:-10}).netOpening,0);
});
