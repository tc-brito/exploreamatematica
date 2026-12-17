import { PLATONIC_NAMES, platonicModel, platonicMeasures } from './geometry-platonic.js';
import { NESTED_TYPES } from './geometry-nested.js';
import { appearance } from './geometry-appearance.js';
import { sanitizeGeometry, solidScene, cuboidNet, pyramidNet, frustumNet, capMetrics, wedgeMetrics, area3D, add, scale, cross, norm } from './geometry-model.js';
import { solidMetrics } from './math.js';
export { add, scale, cross, norm, area3D };
export const sub=(a,b)=>a.map((x,i)=>x-b[i]);
export const dot=(a,b)=>a.reduce((n,x,i)=>n+x*b[i],0);
export const unit=v=>scale(v,1/(norm(v)||1));
export const SPHERE_PARTS={whole:'Esfera completa',cap:'Calota esférica',wedge:'Cunha esférica',lune:'Fuso esférico'};
export const solidName=s=>s.shape==='esfera'?SPHERE_PARTS[s.spherePart||'whole']:SHAPES[s.shape]+(s.tool==='platonic'&&s.truncate?' truncado':'');
export const SHAPES={tetraedro:'Tetraedro',octaedro:'Octaedro',dodecaedro:'Dodecaedro',icosaedro:'Icosaedro',cubo:'Cubo',prisma:'Prisma retangular',regularPrism:'Prisma regular',piramide:'Pirâmide quadrangular',regularPyramid:'Pirâmide regular',cilindro:'Cilindro',cone:'Cone',esfera:'Esfera'};
export const VISIBLE_SHAPES=Object.fromEntries(['cubo','regularPrism','cilindro','regularPyramid','cone','esfera'].map(key=>[key,SHAPES[key]]));
export const EXPERIENCES={platonic:'Sólidos de Platão',pair:'Sólido e Planificação',compare:'Comparar sólidos',slice:'Plano móvel e seção',revolution:'Revolução',nested:'Inscritos e circunscritos'};
export const REVOLUTION_SHAPES={cilindro:'Cilindro',cone:'Cone',esfera:'Esfera'};
export const isPlatonic=s=>Object.hasOwn(PLATONIC_NAMES,s.shape)&&(s.shape!=='cubo'||s.tool==='platonic');
export const isPyramid=s=>['piramide','regularPyramid','cone'].includes(s.shape);
export const isRound=s=>['cilindro','cone','esfera'].includes(s.shape);
export const height=s=>s.shape==='cubo'?s.a:s.shape==='esfera'?2*s.a:s.h;
export const defaults=()=>({mode:'explore',truncate:false,truncation:100,platonicOpening:100,platonicSpeed:1,revolutionSpeed:1,platonicNet:false,triangleApothem:false,triangleVertex:false,triangleFace:false,radicalA:1,radicalH:1,radicalG:1,secondRadicalA:1,secondRadicalH:1,secondRadicalG:1,axisOrigin:'auto',showVertexCoordinates:false,showAxes:false,showGrid:false,axisExtent:12,axisStep:2,axisX:'x',axisY:'y',axisZ:'z',tool:'pair',lockProportions:false,motion:'revolve',revolutionAngle:180,revolutionSpan:0,revolutionAxis:'y',netOpening:100,palette:'didactic',solidColor:'#70a58a',transparency:0,outlineEdges:true,spherePart:'whole',capHeight:2,wedgeAngle:90,shape:'cubo',a:4,b:3,h:6,n:4,dimensionDrivers:['a','h'],frustum:false,top:2,rx:.38,ry:.56,zoom:1,face:'',highlight:'all',k:2,tilt:0,azimuth:0,offset:0,second:'cilindro',secondN:4,secondDimensionDrivers:['a','h'],secondRx:.38,secondRy:.56,secondZoom:1,secondTransparency:0,secondOutlineEdges:true,secondA:4,secondH:6,secondB:3,link:'none',nested:'cylinderSphere',nestedRatio:.7,cavalieri:'shear',level:.5,shear:2,showLabels:false,showVertices:false,showMeasures:true,hiddenEdges:true,fill:true,lineWidth:1.5,widthCm:15,heightCm:10,exact:true,hideAnswers:false,measureA:true,measureH:true,measureB:true,measureG:true,triangleLabels:{},labels:{},points:[],segments:[],planes:[],angles:[],selected:[],coordinateMode:false,construction:'segment',vertexIndex:0,segmentIndex:0,sceneTitle:'Hipótese',scenePhase:'Hipótese'});
const number=(v,d,lo,hi)=>Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d;
const choice=(v,list,d)=>list.includes(v)?v:d;
const short=(v,d='')=>typeof v==='string'?v.slice(0,80):d;
export function sanitizeStudio(raw={}) {
  const d=defaults(),s={...d};
  for(const k of Object.keys(d))if(typeof d[k]==='boolean'&&typeof raw[k]==='boolean')s[k]=raw[k];
  for(const [k,lo,hi] of [['revolutionSpeed',.25,2],['platonicSpeed',.25,2],['platonicOpening',0,100],['truncation',0,100],['axisExtent',1,30],['axisStep',.5,10],['secondN',3,6],['secondRx',-Math.PI,Math.PI],['secondRy',-100,100],['secondZoom',.4,2.5],['secondTransparency',0,85],['capHeight',.05,40],['wedgeAngle',1,360],['revolutionSpan',0,160],['revolutionAngle',0,360],['netOpening',0,100],['a',.5,20],['h',.5,20],['b',.5,20],['top',.1,20],['n',3,6],['rx',-Math.PI,Math.PI],['ry',-100,100],['zoom',.4,2.5],['k',.25,3],['tilt',-90,90],['azimuth',-180,180],['offset',-1,1],['secondA',.5,20],['secondH',.5,20],['secondB',.5,20],['nestedRatio',.1,.95],['level',0,1],['shear',-8,8],['lineWidth',.5,5],['widthCm',3,30],['heightCm',3,25],['vertexIndex',0,100],['segmentIndex',0,40]])s[k]=number(raw[k],d[k],lo,hi);
  for(const key of ['axisX','axisY','axisZ'])s[key]=short(raw[key],d[key]).trim().slice(0,12)||d[key];
  for(const key of ['radicalA','radicalH','radicalG','secondRadicalA','secondRadicalH','secondRadicalG'])s[key]=[1,2,3].includes(raw[key])?raw[key]:1;
  s.hiddenEdges=true;s.measureB=false;
  s.lockProportions=false;s.lineWidth=1.5;s.hideAnswers=false;
  s.axisOrigin=choice(raw.axisOrigin,['auto','base','center',...Array.from({length:100},(_,i)=>String(i))],'auto');
  s.spherePart=choice(raw.spherePart,Object.keys(SPHERE_PARTS),'whole');s.wedgeAngle=Math.round(s.wedgeAngle);
  s.revolutionAngle=Math.round(s.revolutionAngle);s.n=Math.round(s.n);s.secondN=Math.round(s.secondN);s.top=Math.min(s.a,s.top);
  s.shape=choice(raw.shape,Object.keys(SHAPES),'cubo');s.second=choice(raw.second,Object.keys(SHAPES),'cilindro');
  s.mode=choice(raw.mode,['explore','build','figure'],'explore');
  s.tool=choice(raw.tool,['pair','compare','decompose','slice','scale','nested','legacy','revolution','platonic'],'pair');
  if(!['nested','cavalieri'].includes(s.tool)&&['cubo','esfera'].includes(s.shape)){s.a=10;s.capHeight=Math.min(s.capHeight,20);}
  if(s.tool==='platonic'){s.a=10;s.showMeasures=false;}
  s.motion=choice(raw.motion,['rotate','revolve'],'revolve');if(s.tool==='revolution'){s.motion='revolve';s.spherePart='whole';}s.revolutionAxis=choice(raw.revolutionAxis,['x','y'],'y');
  s.highlight=choice(raw.highlight,['all','base','lateral','volume'],'all');
  s.link=choice(raw.link,['none','height','radius','base','baseHeight','volume'],'none');
  if(s.tool==='compare'){s.link='none';if(['cubo','esfera'].includes(s.second))s.secondA=10;}
  if(s.tool==='revolution'&&!Object.hasOwn(REVOLUTION_SHAPES,s.shape))s.shape='cilindro';
  s.nested=choice(raw.nested,Object.keys(NESTED_TYPES),'cylinderSphere');
  s.cavalieri=choice(raw.cavalieri,['shear','cone'],'shear');
  s.construction=choice(raw.construction,['segment','plane','angle'],'segment');
  s.sceneTitle=short(raw.sceneTitle,'Hipótese');s.scenePhase=choice(raw.scenePhase,['Hipótese','Experimento','Conclusão'],'Hipótese');s.face=short(raw.face);
  const validPoint=p=>Array.isArray(p)&&p.length===3&&p.every(x=>Number.isFinite(x)&&Math.abs(x)<=100);
  s.points=Array.isArray(raw.points)?raw.points.slice(0,24).filter(p=>p&&validPoint(p.p)).map(p=>({p:p.p,name:short(p.name,'P')})):[];
  s.triangleLabels={};if(raw.triangleLabels&&typeof raw.triangleLabels==='object')for(const [k,v] of Object.entries(raw.triangleLabels).slice(0,32))if(/^[A-Za-z0-9/]{1,12}$/.test(k)&&v&&typeof v==='object')s.triangleLabels[k]={dx:number(v.dx,0,-600,600),dy:number(v.dy,0,-600,600)};
  s.labels={};if(raw.labels&&typeof raw.labels==='object')for(const [k,v] of Object.entries(raw.labels).slice(0,100))if(/^\d+$/.test(k)&&v&&typeof v==='object')s.labels[k]={name:short(v.name),dx:number(v.dx,10,-180,180),dy:number(v.dy,-12,-180,180)};
  const ids=v=>Array.isArray(v)&&v.every(i=>Number.isInteger(i)&&i>=0&&i<100);
  for(const [key,count]of [['segments',2],['planes',3],['angles',3]])s[key]=Array.isArray(raw[key])?raw[key].slice(0,24).filter(v=>v&&ids(v.ids)&&v.ids.length===count&&new Set(v.ids).size===count).map(v=>({ids:v.ids,name:short(v.name,key==='segments'?'d':'α'),value:short(v.value),dx:number(v.dx,10,-180,180),dy:number(v.dy,-12,-180,180),ends:choice(v.ends,['dot','arrow','tick','none'],'dot')})):[];
  if(raw.legacy && typeof raw.legacy === "object"){ const {studio, ...legacy}=raw.legacy; s.legacy=sanitizeGeometry(legacy); }
  s.capHeight=Math.min(s.capHeight,2*s.a);
  const style=appearance(raw);s.palette=style.palette;s.solidColor=style.color;s.transparency=style.transparency;s.outlineEdges=style.edges;
  for(const [second,primary] of [['secondRx','rx'],['secondRy','ry'],['secondZoom','zoom'],['secondTransparency','transparency'],['secondOutlineEdges','outlineEdges'],['secondN','n']])if(raw[second]===undefined)s[second]=s[primary];
  s.dimensionDrivers=dimensionPair(raw.dimensionDrivers);s.secondDimensionDrivers=dimensionPair(raw.secondDimensionDrivers);
  s.outlineEdges=true;s.secondOutlineEdges=true;
  return s;
}
export function regularBase(a,n,y=0) {
  const radius=a/(2*Math.sin(Math.PI/n));
  return Array.from({length:n},(_,i)=>[radius*Math.cos(2*Math.PI*i/n-Math.PI/2-Math.PI/n),y,radius*Math.sin(2*Math.PI*i/n-Math.PI/2-Math.PI/n)]);
}
const face=(points,id,group='lateral',smooth=false)=>({points,id,group,smooth});
export function model(s, net=false, opening=100) {
  if(isPlatonic(s))return net?{vertices:[],faces:[],edges:[]}:platonicModel(s.shape,s.a,s.truncate?s.truncation/100:0);
  const t=Math.max(0,Math.min(100,opening))/100;
  const H=height(s),tr=s.frustum&&isPyramid(s),regular=s.shape.startsWith('regular');
  let faces=[];
  if(regular){
    const n=s.n,base=regularBase(s.a,n,net?0:-H/2),pyramid=s.shape==='regularPyramid',upper=regularBase(pyramid?(tr?s.top:0):s.a,n,net?H:H/2);
    faces=[face(base,'base0','base')];
    if(!net){
      if(!pyramid||tr)faces.push(face(upper,'base1','base'));
      for(let i=0;i<n;i++)faces.push(face(pyramid&&!tr?[base[i],base[(i+1)%n],[0,H/2,0]]:[base[i],base[(i+1)%n],upper[(i+1)%n],upper[i]],'side'+i));
    }else{
      const ap=s.a/(2*Math.tan(Math.PI/n)),delta=pyramid?ap*(1-(tr?s.top/s.a:0)):0;
      const angle=(pyramid?Math.PI-Math.atan2(H,delta):Math.PI/2)*t;
      const distance=H*Math.sin(angle)-delta*Math.cos(angle),y=H*Math.cos(angle)+delta*Math.sin(angle);
      for(let i=0;i<n;i++){
        const p=base[i],q=base[(i+1)%n],mid=scale(add(p,q),.5),out=unit(mid),dir=unit(sub(q,p));
        const at=u=>add(add(mid,scale(out,distance)),[dir[0]*u,y,dir[2]*u]);
        faces.push(face(pyramid&&!tr?[p,q,at(0)]:[p,q,at((pyramid?s.top:s.a)/2),at(-(pyramid?s.top:s.a)/2)],'side'+i));
        if(i===0&&(!pyramid||tr)){
          const top=regularBase(pyramid?s.top:s.a,n,H),topMid=scale(add(top[0],top[1]),.5),capAngle=Math.PI*t;
          const points=top.map(v=>{const rel=sub(v,topMid),u=dot(rel,dir),w=dot(rel,out);return add(at(u),add(scale(out,w*Math.cos(capAngle)),[0,-w*Math.sin(capAngle),0]));});
          faces.push(face(points,'base1','base'));
        }
      }
    }
  } else if(['cubo','prisma','piramide'].includes(s.shape)){
    const fs=s.shape==='piramide'?(tr?frustumNet('piramide',s.a,s.top,H,net?t:0):pyramidNet(s.a,H,net?t:0)):cuboidNet(s.a,H,s.shape==='cubo'?s.a:s.b,net?t:0);
    faces=fs.map((f,i)=>face(f.points.map(p=>add(p,[0,net?0:-H/2,0])),i===0?'base0':i===5?'base1':'side'+(i-1),i===0||i===5?'base':'lateral'));
  } else {
    if(net&&s.shape==='esfera')return{faces:[],vertices:[],edges:[]};
    const fs=solidScene({...s,type:s.shape,view:net?'net':'solid',opening:t*100,part:s.shape==='esfera'?(s.spherePart==='lune'?'wedge':s.spherePart||'whole'):'whole',capHeight:s.capHeight,wedge:s.wedgeAngle}).faces;
    let baseIndex=0,cutIndex=0;
    faces=fs.filter(f=>s.spherePart!=='lune'||!f.cut).map(f=>{if(s.shape==='esfera'&&s.spherePart==='wedge'&&f.cut)return face(f.points,'cut'+cutIndex++,'cut',false);const flat=f.points.every(p=>Math.abs(p[1]-f.points[0][1])<1e-7);const base=net?!f.smooth:(s.shape!=='esfera'||s.spherePart==='cap')&&flat;
      return face(f.points,base?'base'+baseIndex++:'lateral',base?'base':'lateral',f.smooth);});
  }
  const vertices=[],lookup=new Map(),edges=new Map();
  const index=p=>{const k=p.map(x=>x.toFixed(7)).join(',');if(!lookup.has(k)){lookup.set(k,vertices.length);vertices.push(p);}return lookup.get(k);};
  faces.forEach(f=>{f.indices=f.points.map(index);f.indices.forEach((a,i)=>{const b=f.indices[(i+1)%f.indices.length],key=[a,b].sort((x,y)=>x-y).join(',');if(!edges.has(key))edges.set(key,{a,b,faces:[]});edges.get(key).faces.push(f.id);});});
  return {faces,vertices,edges:[...edges.values()]};
}
export function measures(s){
  if(isPlatonic(s))return platonicMeasures(s.shape,s.a,s.truncate?s.truncation/100:0);
  if(s.shape==='esfera'&&s.spherePart==='lune'){const area=4*Math.PI*s.a*s.a*s.wedgeAngle/360;return{base:0,topBase:0,perimeter:2*Math.PI*s.a,apothem:0,g:0,lateral:area,area,volume:0,height:2*s.a};}
  if(s.shape==='esfera'&&s.spherePart==='cap'){const m=capMetrics(s.a,s.capHeight);return{base:m.base,topBase:0,perimeter:2*Math.PI*m.baseRadius,apothem:0,g:0,lateral:m.curved,area:m.total,volume:m.volume,height:s.capHeight};}
  if(s.shape==='esfera'&&s.spherePart==='wedge'){const m=wedgeMetrics(s.a,s.wedgeAngle);return{base:m.cut,topBase:0,perimeter:0,apothem:0,g:0,lateral:m.curved,area:m.total,volume:m.volume,height:2*s.a};}
  const H=height(s),tr=s.frustum&&isPyramid(s),pyramid=isPyramid(s),regular=s.shape.startsWith('regular'),round=isRound(s);
  const n=regular?s.n:4,apothem=regular?s.a/(2*Math.tan(Math.PI/n)):s.a/2;
  const base=s.shape==='esfera'?0:round?Math.PI*s.a*s.a:s.shape==='prisma'?s.a*s.b:regular?n*s.a*apothem/2:s.a*s.a;
  const perimeter=round?2*Math.PI*s.a:s.shape==='prisma'?2*(s.a+s.b):n*s.a;
  const topBase=tr?base*(s.top/s.a)**2:pyramid?0:base;
  const g=pyramid?Math.hypot(H,(round?s.a:apothem)*(1-(tr?s.top/s.a:0))):H;
  const lateral=s.shape==='esfera'?4*Math.PI*s.a*s.a:pyramid?perimeter*(1+(tr?s.top/s.a:0))*g/2:perimeter*H;
  const volume=s.shape==='esfera'?4*Math.PI*s.a**3/3:pyramid?H*(base+topBase+Math.sqrt(base*topBase))/3:base*H;
  return {base,topBase,perimeter,apothem,g,lateral,area:base+topBase+lateral,volume,height:H};
}
// The cone's generatrix and a regular pyramid's lateral apothem share this right triangle.
export function slantData(s){
  if(!isPyramid(s))return null;
  const cone=s.shape==='cone',H=height(s),tr=!!s.frustum,baseApothem=cone?s.a:s.shape.startsWith('regular')?s.a/(2*Math.tan(Math.PI/s.n)):s.a/2,run=baseApothem*(1-(tr?s.top/s.a:0));
  let p,q;
  if(cone){p=[-s.a*Math.sin(-.24),-H/2,s.a*Math.cos(-.24)];q=[-(tr?s.top:0)*Math.sin(-.24),H/2,(tr?s.top:0)*Math.cos(-.24)];}
  else{const n=s.shape.startsWith('regular')?s.n:4,base=regularBase(s.a,n,-H/2),top=regularBase(tr?s.top:0,n,H/2);const angle=[3,5,6].includes(n)?-.24:.56,depth=p=>-p[0]*Math.sin(angle)+p[2]*Math.cos(angle),edge=base.reduce((best,p,i)=>depth(p)+depth(base[(i+1)%n])>depth(base[best])+depth(base[(best+1)%n])+1e-9?i:best,0);p=scale(add(base[edge],base[(edge+1)%n]),.5);q=tr?scale(add(top[edge],top[(edge+1)%n]),.5):[0,H/2,0];}
  return{g:Math.hypot(H,run),run,min:Math.hypot(.5,run),max:Math.hypot(20,run),p,q,label:cone?'Geratriz (g)':'Apótema lateral (g)'};
}
export function heightFromSlant(s,g){
  const data=slantData(s);
  if(!data||!Number.isFinite(g)||g<data.min-1e-9||g>data.max+1e-9)throw new RangeError('Medida lateral fora dos limites do sólido.');
  return Math.max(.5,Math.min(20,Math.sqrt(Math.max(0,g*g-data.run*data.run))));
}
// The last two edited dimensions are independent; the remaining one is derived.
export function dimensionPair(drivers,edited){
  const pair=Array.isArray(drivers)&&drivers.length===2&&new Set(drivers).size===2&&drivers.every(k=>['a','h','g'].includes(k))?[...drivers]:['a','h'];
  return edited?[...pair.filter(k=>k!==edited),edited].slice(-2):pair;
}
const slantFactor=s=>s.shape==='cone'?1:s.shape==='regularPyramid'?1/(2*Math.tan(Math.PI/s.n)):.5;
export function solveDimensions(s,drivers,changes={}){
  if(!slantData(s))throw new RangeError('Este sólido não tem medida lateral.');
  const pair=dimensionPair(drivers),v={a:s.a,h:s.h,g:slantData(s).g,...changes},c=slantFactor(s),top=s.frustum?s.top:0;
  const dependent=['a','h','g'].find(k=>!pair.includes(k));
  if(dependent==='g')v.g=Math.hypot(v.h,c*(v.a-top));
  if(dependent==='h')v.h=Math.sqrt(v.g*v.g-(c*(v.a-top))**2);
  if(dependent==='a')v.a=top+Math.sqrt(v.g*v.g-v.h*v.h)/c;
  if(!Object.values(v).every(Number.isFinite)||v.a<Math.max(.5,top)-1e-7||v.a>20+1e-7||v.h<.5-1e-7||v.h>20+1e-7||v.g<=0)throw new RangeError('Essas medidas não formam um sólido com lado/raio e altura entre 0,5 e 20.');
  return{a:Math.max(.5,Math.min(20,v.a)),h:Math.max(.5,Math.min(20,v.h)),g:v.g,drivers:pair};
}
export function dimensionBounds(s,key,drivers){
  const pair=dimensionPair(drivers,key),c=slantFactor(s),top=s.frustum?s.top:0,amin=Math.max(.5,top),g=slantData(s).g;
  if(!pair.includes('g'))return key==='a'?[amin,20]:[.5,20];
  if(pair.includes('a'))return key==='g'?[Math.hypot(.5,c*(s.a-top)),Math.hypot(20,c*(s.a-top))]:[Math.max(amin,top+Math.sqrt(Math.max(0,g*g-400))/c),Math.min(20,top+Math.sqrt(Math.max(0,g*g-.25))/c)];
  return key==='g'?[Math.hypot(s.h,c*(amin-top)),Math.hypot(s.h,c*(20-top))]:[Math.max(.5,Math.sqrt(Math.max(0,g*g-(c*(20-top))**2))),Math.min(20,Math.sqrt(Math.max(0,g*g-(c*(amin-top))**2)))];
}
export function comparison(s){
  const t={...s,radicalA:s.secondRadicalA,radicalH:s.secondRadicalH,radicalG:s.secondRadicalG,dimensionDrivers:s.secondDimensionDrivers,shape:s.second,spherePart:'whole',n:s.secondN??s.n,rx:s.secondRx??s.rx,ry:s.secondRy??s.ry,zoom:s.secondZoom??s.zoom,transparency:s.secondTransparency??s.transparency,outlineEdges:s.secondOutlineEdges??s.outlineEdges,a:s.secondA,b:s.secondB,h:s.secondH,frustum:false,points:[],segments:[],planes:[],angles:[],labels:{}},m=measures(s);
  if(['height','baseHeight'].includes(s.link)){t.h=m.height;if(t.shape==='cubo')t.a=m.height;if(t.shape==='esfera')t.a=m.height/2;}
  if(s.link==='radius')t.a=s.a;
  if(['base','baseHeight'].includes(s.link)&&t.shape!=='esfera'){
    const factor=Math.sqrt(m.base/measures(t).base);t.a*=factor;if(t.shape==='prisma')t.b*=factor;
  }
  if(s.link==='volume'){
    if(['esfera','cubo'].includes(t.shape))t.a*=Math.cbrt(m.volume/measures(t).volume);
    else t.h*=m.volume/measures(t).volume;
  }
  // A cube cannot preserve two independent constraints. Use a rectangular prism.
  if(s.link==='baseHeight'&&t.shape==='cubo'&&Math.abs(t.a-m.height)>1e-7){t.shape='prisma';t.b=t.a;t.h=m.height;}
  return t;
}
// Report the displayed dimensions and which ones are controlled by the comparison link.
export function comparisonDimensions(s){
  const t=comparison(s),simple=['cubo','esfera'].includes(t.shape),fields=[{key:'secondA',value:t.a,label:t.shape==='esfera'||['cilindro','cone'].includes(t.shape)?'Raio (r)':t.shape==='cubo'?'Aresta (a)':'Lado da base (a)',calculated:simple?s.link!=='none':['radius','base','baseHeight'].includes(s.link)}];
  if(!simple)fields.push({key:'secondH',value:t.h,label:'Altura (h)',calculated:['height','baseHeight','volume'].includes(s.link)});
  if(t.shape==='prisma')fields.push({key:'secondB',value:t.b,label:'Largura (b)',calculated:['base','baseHeight'].includes(s.link)});
  return fields;
}
export function planeNormal(tilt,azimuth){const t=tilt*Math.PI/180,a=azimuth*Math.PI/180;return[Math.sin(t)*Math.cos(a),Math.cos(t),Math.sin(t)*Math.sin(a)];}
export function planeBasis(n){const u=unit(cross(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0]));return[u,unit(cross(n,u))];}
export function planeThrough(points){const n=cross(sub(points[1],points[0]),sub(points[2],points[0]));if(norm(n)<1e-8)throw Error('Escolha três pontos não alinhados para definir um plano.');const normal=unit(n);return{normal,d:dot(normal,points[0])};}
export function section(faces,normal,d){
  const found=[],push=p=>{if(!found.some(q=>norm(sub(p,q))<1e-6))found.push(p);};
  for(const f of faces)for(let i=0;i<f.points.length;i++){
    const p=f.points[i],q=f.points[(i+1)%f.points.length],a=dot(normal,p)-d,b=dot(normal,q)-d;
    if(Math.abs(a)<1e-7)push(p);if(a*b<0)push(add(p,scale(sub(q,p),a/(a-b))));
  }
  if(found.length<3)return{points:found,area:0,sides:[],flat:[]};
  const c=scale(found.reduce((v,p)=>add(v,p),[0,0,0]),1/found.length),[u,v]=planeBasis(normal);
  found.sort((a,b)=>Math.atan2(dot(sub(a,c),v),dot(sub(a,c),u))-Math.atan2(dot(sub(b,c),v),dot(sub(b,c),u)));
  // Remove collinear mesh intersections, retaining only polygon corners.
  let points=found.filter((p,i)=>norm(cross(sub(p,found[(i+found.length-1)%found.length]),sub(found[(i+1)%found.length],p)))>1e-7);
  if(points.length<3)points=found;
  return{points,area:area3D(points),sides:points.map((p,i)=>norm(sub(points[(i+1)%points.length],p))),flat:points.map(p=>[dot(sub(p,c),u),dot(sub(p,c),v)])};
}
export function mobileSection(s){const faces=model(s).faces,normal=planeNormal(s.tilt,s.azimuth),extent=Math.max(...faces.flatMap(f=>f.points.map(p=>Math.abs(dot(normal,p))))),d=s.offset*extent;return{...section(faces,normal,d),normal,d,extent};}
export function exactNumber(x){if(Math.abs(x)<1e-9)return'0';if(Math.abs(x-Math.round(x))<1e-8)return String(Math.round(x));for(let d=2;d<=1000;d++)if(Math.abs(x*d-Math.round(x*d))<1e-8)return`${Math.round(x*d)}/${d}`;return String(+x.toFixed(4)).replace('.',',');}
export function radical(x){const square=x*x;if(Math.abs(square-Math.round(square))<1e-7){let n=Math.round(square),k=1;for(let i=Math.floor(Math.sqrt(n));i>=2;i--)if(n%(i*i)===0){k=i;n/=i*i;break;}return n===1?String(k):`${k===1?'':k}√${n}`;}for(let d=1;d<=100;d++)if(Math.abs(square*d-Math.round(square*d))<1e-8)return`√(${Math.round(square*d)}${d===1?'':'/'+d})`;return'≈ '+new Intl.NumberFormat('pt-BR',{maximumFractionDigits:3}).format(x);}
export function formatMeasure(value,s,pi=false){if(!pi)for(const [key,v] of [['A',s.a],['H',s.h],['G',slantData(s)?.g]]){const n=s['radical'+key];if([2,3].includes(n)&&Number.isFinite(v)&&Math.abs(value-v)<1e-8)return new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(value/Math.sqrt(n))+'√'+n;}return s.exact?(pi?`${exactNumber(value/Math.PI)}π`:radical(value)):new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(value);}
export function constructionPoints(s){const m=model(s);const vertices=isRound(s)?(s.shape==='esfera'?[[0,0,0],[s.a,0,0],[0,s.a,0]]:[[0,-s.h/2,0],[s.a,-s.h/2,0],[0,s.h/2,0],...(s.shape==='cilindro'?[[s.a,s.h/2,0]]:[])]):m.vertices;return [...vertices,...s.points.map(p=>p.p)];}
export function angleAt(a,b,c){const u=sub(a,b),v=sub(c,b);if(norm(u)*norm(v)<1e-9)throw Error('O ângulo precisa de três pontos distintos.');return Math.acos(Math.max(-1,Math.min(1,dot(u,v)/(norm(u)*norm(v)))))*180/Math.PI;}
export function relation(a,b,c,d){const u=sub(b,a),v=sub(d,c),size=norm(u)*norm(v);if(size<1e-9)return'';if(norm(cross(u,v))/size<1e-7)return'∥';if(Math.abs(dot(u,v))/size<1e-7&&Math.abs(dot(sub(c,a),cross(u,v)))<1e-7)return'⊥';return'';}
export function readLesson(raw){if(!raw||raw.format!=='explore-geometria'||raw.version!==1||!Array.isArray(raw.scenes)||raw.scenes.length>40)throw Error('Arquivo de aula inválido. Use uma sequência exportada por este laboratório (até 40 cenas).');return raw.scenes.map(x=>{if(!x||typeof x.title!=='string'||!x.state||typeof x.state!=='object')throw Error('Uma das cenas está incompleta.');return{title:short(x.title),phase:choice(x.phase,['Hipótese','Experimento','Conclusão'],'Experimento'),state:sanitizeStudio(x.state)};});}
// Expressions keep irrational terms symbolic; approximations are explicitly selected.
export function metricText(s,key){
  if(s.shape==='esfera'&&s.spherePart==='lune')return key==='volume'?'—':formatMeasure(measures(s)[key],s,['area','lateral','perimeter'].includes(key));
  const m=measures(s);if(s.hideAnswers)return'—';if(!s.exact)return new Intl.NumberFormat('pt-BR',{maximumFractionDigits:3}).format(m[key]);
  const A=exactNumber(s.a),H=exactNumber(height(s)),T=exactNumber(s.top),tr=s.frustum&&isPyramid(s),pyramid=isPyramid(s),regular=s.shape.startsWith('regular');
  const times=(a,b)=>a==='1'?b:b==='1'?a:`${a}·${b}`;
  const baseAt=a=>s.shape==='esfera'?'0':isRound(s)?`${exactNumber(a*a)}π`:s.shape==='prisma'?exactNumber(a*s.b):regular?s.n===3?`${exactNumber(a*a/4)}√3`:s.n===4?exactNumber(a*a):s.n===6?`${exactNumber(3*a*a/2)}√3`:`${exactNumber(a*a/4)}√(25 + 10√5)`:exactNumber(a*a);
  const base=baseAt(s.a),top=tr?baseAt(s.top):pyramid?'0':base;
  if(key==='base')return base;if(key==='topBase')return top;
  if(key==='perimeter')return isRound(s)?`${exactNumber(2*s.a)}π`:exactNumber(m.perimeter);
  if(key==='apothem'&&regular)return s.n===3?`${exactNumber(s.a/6)}√3`:s.n===4?exactNumber(s.a/2):s.n===6?`${exactNumber(s.a/2)}√3`:`${A}/[2 tan(36°)]`;
  if(key==='volume'){
    if(s.shape==='esfera')return`${exactNumber(4*s.a**3/3)}π`;
    if(isRound(s))return`${exactNumber(m.volume/Math.PI)}π`;
    if(!regular||s.n===4)return exactNumber(m.volume);
    return `${H}·(${base}${tr?' + √(('+base+')·('+top+')) + '+top:''})${pyramid?'/3':''}`;
  }
  const g=regular&&s.n===5?`√(${exactNumber(height(s)**2)} + [${exactNumber((s.a-(tr?s.top:0)))}/(2 tan(36°))]²)`:formatMeasure(m.g,s);
  const lateral=s.shape==='esfera'?`${exactNumber(4*s.a*s.a)}π`:s.shape==='cilindro'?`${exactNumber(2*s.a*s.h)}π`:s.shape==='cone'?`${exactNumber(s.a+(tr?s.top:0))}π·${g}`:pyramid?times(exactNumber((regular?s.n:4)*(s.a+(tr?s.top:0))/2),g):exactNumber(m.lateral);
  if(key==='lateral')return lateral;
  if(key==='area'){
    if(s.shape==='esfera'||s.shape==='cilindro')return`${exactNumber(m.area/Math.PI)}π`;
    if(!regular&&!pyramid)return exactNumber(m.area);
    return `${base}${top!=='0'?' + '+top:''} + ${lateral}`;
  }
  return formatMeasure(m[key],s);
}
export function reorderScenes(scenes,from,to,cursor){
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=scenes.length||to>=scenes.length)return cursor;
  const active=scenes[cursor];const [moved]=scenes.splice(from,1);scenes.splice(to,0,moved);
  return active?scenes.indexOf(active):-1;
}

export function removeCreatedPoint(s,index){
 if(!Number.isInteger(index)||index<0||index>=s.points.length)return false;
 const removed=constructionPoints({...s,points:[]}).length+index;
 s.points.splice(index,1);
 for(const key of ['segments','planes','angles'])s[key]=s[key].filter(item=>!item.ids.includes(removed)).map(item=>({...item,ids:item.ids.map(id=>id>removed?id-1:id)}));
 s.labels=Object.fromEntries(Object.entries(s.labels).filter(([id])=>+id!==removed).map(([id,label])=>[+id>removed?+id-1:+id,label]));
 s.selected=[];s.vertexIndex=0;s.segmentIndex=0;return true;
}
