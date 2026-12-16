export function explorationState(raw={}){
 const defaults={a:1,b:1,h:0,k:0,x:1,delta:1,lo:-1,hi:1,n:12,composeX:0,expression:'x+1',order:'fg',inverseLo:0,inverseHi:5,showDerivative:false};
 const values={...defaults};for(const k of Object.keys(defaults)){const v=raw?.values?.[k];if(typeof defaults[k]==='number'&&Number.isFinite(v))values[k]=Math.max(-10000,Math.min(10000,v));}
 values.n=Math.max(2,Math.min(100,Math.round(values.n)));
 if(typeof raw?.values?.expression==='string')values.expression=raw.values.expression.slice(0,240);
 if(['fg','gf','both'].includes(raw?.values?.order))values.order=raw.values.order;
 values.showDerivative=raw?.values?.showDerivative===true;
 const fallback=[{expression:'-x',lo:-5,hi:0,left:true,right:false},{expression:'x',lo:0,hi:5,left:true,right:true}];
 const parts=Array.isArray(raw?.parts)&&raw.parts.length?raw.parts.slice(0,5).map(p=>({expression:String(p.expression??'x').slice(0,240),lo:Number.isFinite(p.lo)?p.lo:0,hi:Number.isFinite(p.hi)?p.hi:5,left:p.left===true,right:p.right===true})):fallback;
 const colors={};for(const [key,value]of Object.entries(raw?.colors||{})){if(/^(transform|tangent|integral|pieces|compose|inverse)-[0-9]$/.test(key)&&/^#[0-9a-f]{6}$/i.test(value))colors[key]=value;}
 const visibility={};for(const [key,value]of Object.entries(raw?.visibility||{})){if(/^(transform|tangent|integral|pieces|compose|inverse)-(?:[0-9]|aux|fg|gf)$/.test(key)&&typeof value==='boolean')visibility[key]=value;}
 const styles={};for(const [key,value]of Object.entries(raw?.styles||{})){if(/^(base|transform|tangent|integral|pieces|compose|inverse)-(?:[0-9]|aux|fg|gf)$/.test(key)&&['solid','dashed','dotted'].includes(value))styles[key]=value;}
 return {styles,visibility,colors,mode:['none','transform','tangent','integral','pieces','compose','inverse'].includes(raw?.mode)?raw.mode:'none',selected:Number.isInteger(raw?.selected)&&raw.selected>=0&&raw.selected<=5?raw.selected:null,values,parts};
}
