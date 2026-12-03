import test from 'node:test';
import assert from 'node:assert/strict';
import {buildGraph} from '../assets/plot.js';
import {sanitizeFunctions} from '../assets/function-math.js';
const graph=p=>buildGraph({xmin:-5,xmax:5,ymin:-2,ymax:10,width:600,height:400,professional:true,tickMode:'points',curves:[],points:[p],xlabel:'x',ylabel:'y'}).svg;
test('point coordinate labels and axis values are independent in exported SVG',()=>{
 for(const axisValues of [true,false])for(const showCoordinates of [true,false]){
  const svg=graph({x:0,y:8,project:false,axisValues,showCoordinates});
  assert.equal(svg.includes('>8</text>'),axisValues);
  assert.equal(svg.includes('(0; 8)'),showCoordinates);
  assert.ok(svg.includes('class="fixed-point"><circle'));
 }
 const named=graph({x:2,y:8,label:'A',project:false,axisValues:true,showCoordinates:false});
 assert.ok(named.includes('>A</text>'));assert.ok(named.includes('>8</text>'));assert.ok(!named.includes('point-projection'));
});
test('display preferences persist for both function modes while old named points keep their labels',()=>{
 const p={x:0,y:8,axisValues:false,showCoordinates:false,project:true};
 const s=sanitizeFunctions({points:[p],free:{points:[p]}});
 for(const point of [s.points[0],s.free.points[0]]){assert.equal(point.axisValues,false);assert.equal(point.showCoordinates,false);assert.equal(point.project,true);}
 assert.equal(sanitizeFunctions({free:{points:[{x:0,y:8,label:'A'}]}}).free.points[0].showCoordinates,false);
});
test('axis-value offsets move only the text and travel with shared points',()=>{
 const p={x:-1,y:8,label:'A',project:true,axisValues:true,showCoordinates:false};
 const moved={...p,xValueDx:12,xValueDy:-8,yValueDx:16,yValueDy:20};
 const label=(svg,axis)=>svg.match(new RegExp('<text data-axis-value="'+axis+'" x="([^"]+)" y="([^"]+)"[^>]*>[^<]+</text>')).slice(1,3).map(Number);
 const a=graph(p),b=graph(moved);
 assert.deepEqual(label(b,'x').map((n,i)=>n-label(a,'x')[i]),[12,-8]);
 assert.deepEqual(label(b,'y').map((n,i)=>n-label(a,'y')[i]),[16,20]);
 assert.deepEqual(a.match(/<circle[^>]+>/g),b.match(/<circle[^>]+>/g));
 assert.deepEqual(a.match(/<path class="point-projection"[^>]+>/g),b.match(/<path class="point-projection"[^>]+>/g));
 for(const point of [sanitizeFunctions({points:[moved]}).points[0],sanitizeFunctions({free:{points:[moved]}}).free.points[0]])for(const key of ['xValueDx','xValueDy','yValueDx','yValueDy'])assert.equal(point[key],moved[key]);
 const reset=sanitizeFunctions({points:[{...p,xValueDx:Infinity,yValueDy:999}]}).points[0];assert.equal(reset.xValueDx,0);assert.equal(reset.yValueDy,200);
});
