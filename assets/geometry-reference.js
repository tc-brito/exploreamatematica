import {constructionPoints,height} from './geometry-workbench-model.js';
export function referenceOrigin(s){
 if(s.mode!=='build')return[0,0,0];
 if(s.axisOrigin==='center'||s.shape==='esfera')return[0,0,0];
 if(s.axisOrigin==='base'||['cilindro','cone'].includes(s.shape))return[0,-height(s)/2,0];
 const vertices=constructionPoints({...s,points:[]}),index=/^\d+$/.test(s.axisOrigin||'')?+s.axisOrigin:0;
 return vertices[index]||vertices[0]||[0,0,0];
}
// World-space references use the same unit and origin as the solid.
export function referenceGeometry(s){
 const extent=Math.min(30,Math.max(1,s.axisExtent||12)),step=Math.min(10,Math.max(.5,s.axisStep||2)),grid=[],axes=[];
 if(s.showGrid)for(let i=-Math.floor(extent/step);i<=Math.floor(extent/step);i++){const v=i*step;grid.push([[-extent,0,v],[extent,0,v]],[[v,0,-extent],[v,0,extent]]);}
 if(s.showAxes)for(let k=0;k<3;k++){
  const point=value=>[0,0,0].map((_,i)=>i===[2,0,1][k]?value:0),ticks=[];
  for(let i=-Math.floor(extent/step);i<=Math.floor(extent/step);i++)if(i){const value=i*step,p=point(value),q=[...p],r=[...p],j=([2,0,1][k]+1)%3;q[j]-=extent*.012;r[j]+=extent*.012;ticks.push({value,p,q,r});}
  axes.push({name:s[['axisX','axisY','axisZ'][k]]||['x','y','z'][k],p:point(-extent),q:point(extent),ticks,color:['#b05232','#367c52','#416ab2'][k]});
 }
 const origin=referenceOrigin(s),move=p=>p.map((v,i)=>v+origin[i]);
 for(let i=0;i<grid.length;i++)grid[i]=grid[i].map(move);
 for(const axis of axes){axis.p=move(axis.p);axis.q=move(axis.q);for(const tick of axis.ticks)for(const key of ['p','q','r'])tick[key]=move(tick[key]);}
 return{extent,grid,axes,origin};
}
