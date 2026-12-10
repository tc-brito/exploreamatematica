import {notableTriangles} from './geometry-pyramid-triangles.js';
import {referenceGeometry,referenceOrigin} from './geometry-reference.js';
import { appearance, faceColor } from './geometry-appearance.js';
import {isPlatonic,model,constructionPoints,add,sub,scale,dot,cross,norm,unit,planeBasis,planeThrough,section,height,formatMeasure,angleAt,relation,isRound,regularBase,slantData} from './geometry-workbench-model.js';
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const radicalSVG=label=>esc(label).replace(/√([0-9]+)/g,(_,n)=>`√<tspan text-decoration="overline" style="text-decoration:overline;text-decoration-skip-ink:none">${n}</tspan>`);
export function faceName(f){if(f.id?.startsWith('poly'))return 'Face '+(Number(f.id.slice(4))+1);if(f.group==='cut')return 'Face de corte'+(/^cut\d+$/.test(f.id)?' '+(Number(f.id.replace('cut',''))+1):'');return f.group==='base'?(f.id==='base0'?'Base inferior':'Base superior'):f.id==='lateral'?'Superfície lateral':'Lateral '+String.fromCharCode(65+(Number(f.id.replace('side',''))||0));}
export function pointName(s,i){return s.labels[i]?.name||s.points[i-constructionPoints({...s,points:[]}).length]?.name||String.fromCharCode(65+i%26)+(i>=26?Math.floor(i/26):'');}
export function project(s,points,flat=false,span=0,origin=false,fixed=false){
  const rx=flat?Math.PI/2:s.rx,ry=flat?0:s.ry;
  const rotate=([x,y,z])=>{const u=x*Math.cos(ry)+z*Math.sin(ry),v=-x*Math.sin(ry)+z*Math.cos(ry);return[u,y*Math.cos(rx)-v*Math.sin(rx),y*Math.sin(rx)+v*Math.cos(rx)];};
  const p=points.map(rotate),min=[0,1].map(i=>Math.min(...p.map(v=>v[i]))),max=[0,1].map(i=>Math.max(...p.map(v=>v[i]))),cx=origin?0:(min[0]+max[0])/2,cy=origin?0:(min[1]+max[1])/2;
  const factor=(fixed?300/Math.max(span,1):Math.min(440/Math.max(span,max[0]-min[0],1),300/Math.max(span,max[1]-min[1],1)))*s.zoom;
  const at=p=>{const v=rotate(p);return[300+(v[0]-cx)*factor,195-(v[1]-cy)*factor];};
  return{rotate,at,factor,points:ps=>ps.map(at).map(p=>p.map(x=>x.toFixed(3)).join(',')).join(' ')};
}
// Curves stay on the curved surface, bounded by the wedge's actual opening.
export function sphereReferenceCurves(s){
  const sweep=(['wedge','lune'].includes(s.spherePart)?s.wedgeAngle:360)*Math.PI/180,R=s.a;
  const divisions=Math.max(1,Math.ceil(sweep/(Math.PI/2))),full=sweep>=2*Math.PI-1e-8,curves=[];
  for(let j=0;j<=divisions-(full?1:0);j++){
    const phi=sweep*j/divisions;
    curves.push({kind:'meridian',points:Array.from({length:65},(_,i)=>{const t=Math.PI*i/64;return[R*Math.sin(t)*Math.cos(phi),R*Math.cos(t),R*Math.sin(t)*Math.sin(phi)];})});
  }
  for(const latitude of [-Math.PI/4,0,Math.PI/4])curves.push({kind:'parallel',points:Array.from({length:97},(_,i)=>{const phi=sweep*i/96;return[R*Math.cos(latitude)*Math.cos(phi),R*Math.sin(latitude),R*Math.cos(latitude)*Math.sin(phi)];})});
  return curves;
}
export function renderSolid(s,opts={}){
  const triangles=opts.net||opts.dimensionOnly?[]:notableTriangles(s),triangleStyle={...s};if(triangles.length)s={...s,showMeasures:false,showLabels:false,showVertices:false};
  const net=!!opts.net,m=opts.model||model(s,net,opts.opening??100),cp=constructionPoints(s),all=m.faces.flatMap(f=>f.points).concat(!net&&(s.shape!=='esfera'||s.spherePart!=='cap'||s.showLabels||s.mode==='build')?cp:[]);
  if(!all.length)return'<text x="300" y="180" text-anchor="middle" fill="currentColor">Sem planificação exata</text>';
  const refs=referenceGeometry(s.mode==='build'&&!net?s:{});if(refs.axes.length||refs.grid.length)all.push(...refs.axes.flatMap(axis=>[axis.p,axis.q]),...refs.grid.flat());
  const t=net?(opts.opening??100)/100:0,netCamera=net?{...s,rx:s.rx*(1-t)+Math.PI/2*t,ry:s.ry*(1-t)}:s;
  const shift=p=>[p[0],p[1]+(s.centerY||0),p[2]],pr=project(s.mode==='build'&&s.showVertexCoordinates?{...netCamera,zoom:netCamera.zoom*.72}:netCamera,all.map(shift),false,opts.span||0,opts.origin,opts.fixedSpan),rotate=pr.rotate,at=p=>pr.at(shift(p)),points=ps=>ps.map(at).map(p=>p.map(x=>x.toFixed(3)).join(',')).join(' '),ink=s.mode==='figure'?'#17211c':'#244e42',lineWidth=s.lineWidth;
  const center=scale(all.reduce((a,p)=>add(a,p),[0,0,0]),1/all.length);
  const faceData=m.faces.map((f,i)=>{const c=scale(f.points.reduce((a,p)=>add(a,p),[0,0,0]),1/f.points.length);let n=[0,0,0];for(let j=1;j<f.points.length-1&&norm(n)<1e-8;j++)n=cross(sub(f.points[j],f.points[0]),sub(f.points[j+1],f.points[0]));if(dot(n,sub(c,center))<0)n=scale(n,-1);return{...f,i,z:rotate(c)[2],front:net||rotate(n)[2]>=-1e-8};});
  const style=appearance(s);
  const active=f=>s.face?f.id===s.face:s.highlight==='all'||s.highlight==='volume'||f.group===s.highlight;
  let html='<defs><marker id="segment-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10" fill="none" stroke="#365c96" stroke-width="1.5"/></marker></defs>';
  for(const [p,q]of refs.grid)html+=`<path class="reference-grid" d="M${at(p)}L${at(q)}" stroke="#86998e" opacity=".3" stroke-width=".65" fill="none" pointer-events="none"/>`;
  for(const f of [...faceData].sort((a,b)=>a.z-b.z)){
    const selected=s.face===f.id,color=selected?'#e8a33c':faceColor(f,f.i,style);
    html+=`<polygon data-face="${esc(f.id)}" points="${points(f.points)}" fill="${s.fill||net?color:'transparent'}" fill-opacity="${(active(f)?opts.ghost?.2:.88:.16)*(triangles.length?.13:1)*(1-style.transparency/100)}" stroke="${net?ink:'none'}" stroke-width="${net?lineWidth:.35}" class="solid-face"><title>${esc(faceName(f))}</title></polygon>`;
  }
  const byVertex=new Map();for(const f of faceData)for(const i of f.indices||[]){if(!byVertex.has(i))byVertex.set(i,[]);byVertex.get(i).push(f);}
  if(!net&&style.edges){
    for(const e of m.edges){const adjacent=(byVertex.get(e.a)||[]).filter(f=>f.indices.includes(e.b));const visible=adjacent.some(f=>f.front),smooth=adjacent.length&&adjacent.every(f=>f.smooth),silhouette=adjacent.some(f=>f.front)&&adjacent.some(f=>!f.front);
      if(smooth&&!silhouette&&!e.feature)continue;if(!visible&&!s.hiddenEdges)continue;
      const p=at(m.vertices[e.a]),q=at(m.vertices[e.b]);html+=`<path d="M${p}L${q}" fill="none" stroke="${ink}" stroke-width="${lineWidth}" ${visible?'':'stroke-dasharray="5 5" opacity=".65"'}/>`;
    }
  }
  const occupiedLabels=[],solidScreen=m.vertices.map(at),solidBounds={left:Math.min(...solidScreen.map(p=>p[0])),right:Math.max(...solidScreen.map(p=>p[0])),top:Math.min(...solidScreen.map(p=>p[1])),bottom:Math.max(...solidScreen.map(p=>p[1]))};
  const coordinateOffset=(p,label)=>{
    const [x,y]=at(p),w=label.length*8.6+14,h=23,left=x<(solidBounds.left+solidBounds.right)/2;
    const candidates=[];
    for(const side of [left,!left])for(const shiftY of [0,-28,28,-56,56,-84,84,-112,112,-140,140,-168,168]){
      const cx=side?solidBounds.left-w/2-14:solidBounds.right+w/2+14,cy=Math.max(26,Math.min(370,y+shiftY));
      const box={x:cx-w/2,y:cy-h,w,h};
      if(box.x<4||box.x+w>596)continue;
      const clashes=occupiedLabels.filter(b=>box.x<b.x+b.w+6&&box.x+w+6>b.x&&box.y<b.y+b.h+5&&box.y+h+5>b.y).length;
      candidates.push({dx:cx-x,dy:cy-y,score:clashes*10000+Math.abs(cx-x)+Math.abs(cy-y)});
    }
    candidates.sort((a,b)=>a.score-b.score);return candidates[0]||{dx:10,dy:-24};
  };
  const text=(p,label,color=ink,dx=0,dy=0,extra='')=>{const [x,y]=at(p);occupiedLabels.push({x:x+dx-label.length*4.3-7,y:y+dy-23,w:label.length*8.6+14,h:23});return`<text x="${x+dx}" y="${y+dy}" fill="${color}" font-family="Arial,sans-serif" font-size="17" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round" ${extra}>${radicalSVG(label)}</text>`;};
  const segment=(p,q,label='',color='#365c96',dash=false,dx=0,dy=-12,ends='none')=>{const a=at(p),b=at(q);let out=`<path d="M${a}L${b}" fill="none" stroke="${color}" stroke-width="${lineWidth}" ${dash?'stroke-dasharray="6 4"':''} ${ends==='arrow'?'marker-start="url(#segment-arrow)" marker-end="url(#segment-arrow)"':''}/>`;
    for(const v of [a,b])if(ends==='dot')out+=`<circle cx="${v[0]}" cy="${v[1]}" r="3" fill="${color}"/>`;else if(ends==='tick'){const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);out+=`<path d="M${v[0]-4*Math.sin(angle)},${v[1]+4*Math.cos(angle)}L${v[0]+4*Math.sin(angle)},${v[1]-4*Math.cos(angle)}" stroke="${color}"/>`;}
    if(label){const match=/^(a|h|ap|g|r)(?: =|$)/.exec(label),key=match?'dim'+match[1]:null,manual=key?s.triangleLabels?.[key]:null,ox=manual?.dx??dx,oy=manual?.dy??dy;
      out+=text(scale(add(p,q),.5),label,color,ox,oy,key?`data-triangle-label="${key}" data-triangle-dx="${ox}" data-triangle-dy="${oy}" style="cursor:move;pointer-events:all;touch-action:none"`:'');}return out;};
  if(opts.dimensionOnly){
    const H=height(s),a=s.a,key=opts.dimensionOnly,curved=isRound(s),base=s.shape.startsWith('regular')?regularBase(a,s.n,-H/2):null;
    let p,q,name,measured=s[key];
    if(s.shape==='esfera'&&s.spherePart==='cap'){const y=s.a-s.capHeight,b=Math.sqrt(Math.max(0,2*s.a*s.capHeight-s.capHeight*s.capHeight));if(key==='capHeight'){p=[0,y,0];q=[0,s.a,0];name='h';measured=s.capHeight;}else{p=[0,y,0];q=[b,y,0];name='r';measured=b;}}
    else if(isPlatonic(s)){const e=m.edges[0];p=m.vertices[e.a];q=m.vertices[e.b];name='a';}
    else if(key==='g'&&slantData(s)){const data=slantData(s);p=data.p;q=data.q;name='g';measured=data.g;}
    else if(key==='h'){p=[0,-H/2,0];q=[0,H/2,0];name='h';}
    else if(key==='b'){p=[a/2,-H/2,-s.b/2];q=[a/2,-H/2,s.b/2];name='b';}
    else if(key==='top'&&base){[p,q]=regularBase(s.top,s.n,H/2);name='b menor';}
    else if(key==='top'){p=curved?[0,H/2,0]:[-s.top/2,H/2,s.top/2];q=[s.top/(curved?1:2),H/2,curved?0:s.top/2];name=curved?'r menor':'b menor';}
    else{p=curved?[0,s.shape==='esfera'?0:-H/2,0]:base?base[0]:[-a/2,-H/2,(s.shape==='prisma'?s.b:a)/2];q=curved?[a,s.shape==='esfera'?0:-H/2,0]:base?base[1]:[a/2,-H/2,(s.shape==='prisma'?s.b:a)/2];name=curved?'r':'a';}
    return `<g class="dimension-highlight" pointer-events="none">${segment(p,q,((s.shape==='esfera'&&s.spherePart==='cap'||key==='g'&&s.measureG!==false)&&s.showMeasures)?'':name+(s.hideAnswers||s.shape==='esfera'?'':' = '+new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(measured)),'#b76330',false,0,-16,'dot')}</g>`;
  }
  if(!net&&s.shape==='esfera'&&['whole','wedge','lune'].includes(s.spherePart)&&style.edges){
    for(const curve of sphereReferenceCurves(s))for(let i=1;i<curve.points.length;i++){
      const p=curve.points[i-1],q=curve.points[i],front=rotate(scale(add(p,q),.5))[2]>=0;
      if(!front&&!s.hiddenEdges)continue;
      html+=`<path class="sphere-reference ${curve.kind}" d="M${at(p)}L${at(q)}" fill="none" pointer-events="none" stroke="${ink}" stroke-width="${Math.max(1.5,lineWidth)}" ${front?'':'stroke-dasharray="3 4" opacity=".5"'}/>`;
    }
  }
  if(!net&&s.shape==='esfera'&&s.spherePart==='cap'&&s.capHeight>=2*s.a-1e-8){const [x,y]=at([0,0,0]);html+=`<circle class="complete-cap-outline" cx="${x}" cy="${y}" r="${s.a*pr.factor}" fill="none" stroke="${ink}" stroke-width="${lineWidth}"/>`;}
  if(!net&&s.shape==='esfera'&&s.spherePart==='wedge'&&s.wedgeAngle<360){const angle=s.wedgeAngle*Math.PI/180;for(const phi of [0,angle])html+=`<path class="wedge-radius" d="M${at([0,0,0])}L${at([s.a*Math.cos(phi),0,s.a*Math.sin(phi)])}" fill="none" stroke="${ink}" stroke-width="${lineWidth}"/>`;}
  if(opts.section){const sec=opts.section,[u,v]=planeBasis(sec.normal),c=scale(sec.normal,sec.d),extent=sec.extent||Math.max(s.a,height(s))*.7;const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>add(c,add(scale(u,x*extent),scale(v,y*extent))));
    html+=`<polygon points="${points(corners)}" fill="#d39226" fill-opacity=".12" stroke="#a56c13" stroke-dasharray="5 4"/>`;
    if(sec.points.length>=3)html+=`<polygon points="${points(sec.points)}" fill="#e8a33c" fill-opacity=".65" stroke="#8e5713" stroke-width="2.5"/>`;
  }
  if(!net){
    if(s.showMeasures&&s.shape==='esfera'&&['wedge','lune'].includes(s.spherePart)&&s.wedgeAngle<360){const angle=s.wedgeAngle*Math.PI/180,r=s.a*.4,arc=Array.from({length:33},(_,i)=>[r*Math.cos(angle*i/32),0,r*Math.sin(angle*i/32)]);html+=`<polyline points="${points(arc)}" fill="none" stroke="#65428d" stroke-width="2"/>`+text([0,0,0],s.hideAnswers?'θ':`θ = ${s.wedgeAngle}°`,'#65428d',s.triangleLabels?.dimTheta?.dx??70,s.triangleLabels?.dimTheta?.dy??-38,`data-triangle-label="dimTheta" data-triangle-dx="${s.triangleLabels?.dimTheta?.dx??70}" data-triangle-dy="${s.triangleLabels?.dimTheta?.dy??-38}" style="cursor:move;pointer-events:all;touch-action:none"`);}
    if(s.showMeasures&&s.shape==='esfera'&&s.spherePart==='cap'){const y=s.a-s.capHeight,b=Math.sqrt(Math.max(0,s.a*s.a-y*y));if(s.measureH)html+=segment([0,y,0],[0,s.a,0],`h${s.hideAnswers?'':' = '+formatMeasure(s.capHeight,s)}`,'#65428d',true,-28,0,'tick');if(s.measureA&&b>1e-8)html+=segment([0,y,0],[b,y,0],'r','#754813',true,24,-10,'tick');}
    if(s.showMeasures&&s.measureG!==false&&slantData(s)){const data=slantData(s);html+=segment(data.p,data.q,`g${s.hideAnswers?'':' = '+formatMeasure(data.g,s)}`,'#754813',true,22,0,'tick');}
    if(s.showMeasures&&isPlatonic(s)&&s.measureA){const edge=m.edges.reduce((best,e)=>{const depth=e=>{const p=scale(add(m.vertices[e.a],m.vertices[e.b]),.5);return -p[0]*Math.sin(.56)+p[2]*Math.cos(.56);};return depth(e)>depth(best)?e:best;},m.edges[0]);html+=segment(m.vertices[edge.a],m.vertices[edge.b],`a${s.hideAnswers?'':' = '+formatMeasure(s.a,s)}`,'#754813',false,0,20,'tick');}
    if(s.showMeasures&&!isPlatonic(s)&&!(s.shape==='esfera'&&s.spherePart==='cap')){
      const H=height(s),a=s.a,curved=isRound(s),regular=s.shape.startsWith('regular'),base=regular?regularBase(a,s.n,-H/2):null;
      const frontEdge=base?base.reduce((best,p,i)=>{const q=base[(i+1)%base.length],b=base[best],c=base[(best+1)%base.length],depth=v=>-v[0]*Math.sin(['regularPrism','regularPyramid'].includes(s.shape)&&[3,5,6].includes(s.n)?-.24:.56)+v[2]*Math.cos(['regularPrism','regularPyramid'].includes(s.shape)&&[3,5,6].includes(s.n)?-.24:.56);return depth(p)+depth(q)>depth(b)+depth(c)+1e-9?i:best;},0):0;
      if(s.measureA&&s.shape!=='cubo'){const p=curved?[0,s.shape==='esfera'?0:-H/2,0]:regular?base[frontEdge]:[-a/2,-H/2,(s.shape==='prisma'?s.b:a)/2],q=curved?[-a*Math.sin(-.24),s.shape==='esfera'?0:-H/2,a*Math.cos(-.24)]:regular?base[(frontEdge+1)%base.length]:[a/2,-H/2,(s.shape==='prisma'?s.b:a)/2];html+=segment(p,q,`${curved?'r':'a'}${s.hideAnswers||s.shape==='esfera'?'':' = '+formatMeasure(a,s)}`,'#754813',false,0,24,'tick');}
      if(s.measureH&&!['cubo','esfera'].includes(s.shape))html+=segment([0,-H/2,0],[0,H/2,0],`h${s.hideAnswers?'':' = '+formatMeasure(H,s)}`,'#65428d',true,-24,0,'tick');
      if(s.measureB&&s.shape==='prisma')html+=segment([a/2,-H/2,-s.b/2],[a/2,-H/2,s.b/2],`b${s.hideAnswers?'':' = '+formatMeasure(s.b,s)}`,'#365c96',false,20,12,'tick');
      if(regular&&s.measureG!==false){const mid=scale(add(base[frontEdge],base[(frontEdge+1)%base.length]),.5);html+=segment([0,-H/2,0],mid,`ap${s.hideAnswers?'':' = '+formatMeasure(norm(sub(mid,[0,-H/2,0])),s)}`,'#754813',true,0,-12);}
    }
    for(const plane of s.planes){const ps=plane.ids.map(i=>cp[i]);if(ps.some(p=>!p))continue;try{const p=planeThrough(ps),cut=section(m.faces,p.normal,p.d);if(cut.points.length>=3)html+=`<polygon points="${points(cut.points)}" fill="#8e79b0" fill-opacity=".3" stroke="#65428d" stroke-width="2"/>`;}catch{}}
    for(let i=0;i<s.segments.length;i++){const seg=s.segments[i],[p,q]=seg.ids.map(j=>cp[j]);if(!p||!q)continue;const label=seg.name+(s.hideAnswers?'':' = '+(seg.value||formatMeasure(norm(sub(p,q)),s)));html+=segment(p,q,label,'#365c96',false,seg.dx,seg.dy,seg.ends);}
    for(const angle of s.angles){const ps=angle.ids.map(i=>cp[i]);if(ps.some(p=>!p))continue;const [a,b,c]=ps;let theta;try{theta=angleAt(a,b,c);}catch{continue;}const r=Math.min(norm(sub(a,b)),norm(sub(c,b)))*.18,u=scale(unit(sub(a,b)),r),v=scale(unit(sub(c,b)),r);
      html+=segment(a,b,'','#65428d')+segment(b,c,'','#65428d');if(Math.abs(theta-90)<1e-6)html+=`<polyline points="${points([add(b,u),add(add(b,u),v),add(b,v)])}" stroke="#65428d" stroke-width="2" fill="none"/>`;
      html+=text(add(b,add(u,v)),`${angle.name}${s.hideAnswers?'':' = '+theta.toFixed(1).replace('.',',')+'°'}`,'#65428d',angle.dx,angle.dy);
    }
    if(s.segments.length>=2){const [a,b]=s.segments.slice(-2),ps=[...a.ids,...b.ids].map(i=>cp[i]);if(ps.every(Boolean)){const rel=relation(...ps);if(rel)html+=`<text x="300" y="365" text-anchor="middle" font-size="18" fill="${ink}">${esc(a.name)} ${rel} ${esc(b.name)}</text>`;}}
    if(s.showLabels||s.showVertices!==false||s.mode==='build'&&s.showVertexCoordinates)cp.forEach((p,i)=>{const [x,y]=at(p),label=s.labels[i]||{};if(s.showVertices!==false)html+=`<circle data-point="${i}" cx="${x}" cy="${y}" r="${s.mode==='build'?7:3}" fill="${s.selected.includes(i)?'#e8a33c':ink}" stroke="white" stroke-width="1.2"/>`;if(s.showLabels||s.mode==='build'&&s.showVertexCoordinates){const relative=sub(p,referenceOrigin(s)),coords=s.mode==='build'&&s.showVertexCoordinates?'('+[relative[2],relative[0],relative[1]].map(v=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(Math.abs(v)<1e-8?0:v)).join('; ')+')':'';const key='coord'+i,position=coords?s.triangleLabels?.[key]:label,initial=coords?coordinateOffset(p,(s.showLabels?pointName(s,i)+' ':'')+coords):{dx:label.dx??10,dy:label.dy??-12},dx=position?.dx??initial.dx,dy=position?.dy??initial.dy;html+=text(p,(s.showLabels?pointName(s,i)+(coords?' ':''):'')+coords,ink,dx,dy,coords?`data-triangle-label="${key}" data-triangle-dx="${dx}" data-triangle-dy="${dy}" style="cursor:move;pointer-events:all;touch-action:none"`:`data-label="${i}" style="cursor:move"`);}});
  }
  if(triangles.length){
    const labels=new Map(),edges=new Set(),occupied=[];
    const clearText=(p,label,color,dx=0,dy=-12,identity=label)=>{
      const [x,y]=at(p),w=label.length*7.4+12,h=22;
      const candidates=[[dx,dy],[dx,-32],[dx,30],[-48,-12],[48,12],[-65,32],[65,-32],[0,55],[0,-58]];
      let chosen=candidates[0];
      for(const offset of candidates){const box={x:x+offset[0]-w/2,y:y+offset[1]-h,w,h};if(!occupied.some(b=>box.x<b.x+b.w+6&&box.x+box.w+6>b.x&&box.y<b.y+b.h+5&&box.y+box.h+5>b.y)){chosen=offset;occupied.push(box);break;}}
      const key=identity,manual=triangleStyle.triangleLabels?.[key];
      const offset=manual?[manual.dx,manual.dy]:chosen;
      return text(p,label,color,...offset,`data-triangle-dx="${offset[0]}" data-triangle-dy="${offset[1]}" data-triangle-label="${esc(key)}" style="cursor:move;pointer-events:all;touch-action:none"`);
    };
    for(const t of triangles){
      html+=`<g class="notable-triangle" data-triangle="${t.key}" pointer-events="none"><title>${esc(t.name)}</title><polygon points="${points(t.points)}" fill="${t.color}" fill-opacity=".3" stroke="${t.color}" stroke-width="3" stroke-linejoin="round"/>`;
      const b=t.points[t.right],a=t.points[(t.right+2)%3],c=t.points[(t.right+1)%3],r=Math.min(norm(sub(a,b)),norm(sub(c,b)))*.13,u=scale(unit(sub(a,b)),r),v=scale(unit(sub(c,b)),r);
      html+=`<polyline points="${points([add(b,u),add(add(b,u),v),add(b,v)])}" stroke="${t.color}" stroke-width="2" fill="none"/>`;
      t.points.forEach((p,i)=>{labels.set(t.names[i],p);const q=t.points[(i+1)%3],name=t.sides[i],edge=[p.join(','),q.join(',')].sort().join('|');
        if(!edges.has(edge)&&triangleStyle.showMeasures&&(name==='h'?triangleStyle.measureH:['g','ap'].includes(name)?triangleStyle.measureG!==false:triangleStyle.measureA)){html+=clearText(scale(add(p,q),.5),formatMeasure(norm(sub(p,q)),triangleStyle),t.color,0,-12,name);edges.add(edge);}
      });html+='</g>';
    }
    for(const [name,p]of labels){if(triangleStyle.showVertices!==false){const [x,y]=at(p);html+=`<circle cx="${x}" cy="${y}" r="3.5" fill="${ink}" stroke="white"/>`;}if(triangleStyle.showLabels)html+=clearText(p,name,ink,10,-14);}
  }
  for(const axis of refs.axes){
    if(Math.hypot(...at(axis.q).map((v,i)=>v-at(axis.p)[i]))<1)continue;
    html+=`<g class="reference-axis" pointer-events="none"><path d="M${at(axis.p)}L${at(axis.q)}" stroke="${axis.color}" stroke-width="1.3" fill="none" marker-end="url(#segment-arrow)"/>`+text(axis.q,axis.name,axis.color,8,-10);
    for(const tick of axis.ticks)html+=`<path d="M${at(tick.q)}L${at(tick.r)}" stroke="${axis.color}" stroke-width="1"/>`+text(tick.p,new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(tick.value),axis.color,8,12,'class="axis-tick"');
    html+='</g>';
  }
  return html;
}
export function renderSection(sec,s){
  if(sec.flat.length<3||sec.area<1e-8)return'<text x="300" y="190" text-anchor="middle" fill="currentColor">O plano não forma uma seção com área.</text>';
  const xs=sec.flat.map(p=>p[0]),ys=sec.flat.map(p=>p[1]);
  const f=Math.min(400/Math.max(1,Math.max(...xs)-Math.min(...xs)),260/Math.max(1,Math.max(...ys)-Math.min(...ys))),cx=(Math.max(...xs)+Math.min(...xs))/2,cy=(Math.max(...ys)+Math.min(...ys))/2;
  const pts=sec.flat.map(([x,y])=>[300+(x-cx)*f,190-(y-cy)*f]);
  let out=`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="#efd19a" stroke="#9b641d" stroke-width="2"/>`;
  if(!isRound(s))pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],x=(p[0]+q[0])/2,y=(p[1]+q[1])/2;out+=`<text x="${x}" y="${y-10}" text-anchor="middle" fill="#513514" stroke="#fff" stroke-width="3" paint-order="stroke" font-size="16">${esc(s.hideAnswers?'ℓ'+(i+1):formatMeasure(sec.sides[i],s))}</text>`;});return out;
}
