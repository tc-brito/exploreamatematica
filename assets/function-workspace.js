export function createHistory(initial){
 let entries=[JSON.stringify(initial)],index=0,last=0;
 return {record(value){const next=JSON.stringify(value);if(next===entries[index])return;const now=Date.now();entries=entries.slice(0,index+1);if(index>0&&now-last<400)entries[index]=next;else{entries.push(next);index++;}if(entries.length>80){entries.shift();index--;}last=now;},undo(){if(index>0){last=0;return JSON.parse(entries[--index]);}},redo(){if(index<entries.length-1){last=0;return JSON.parse(entries[++index]);}},get canUndo(){return index>0;},get canRedo(){return index<entries.length-1;}};
}
export function fitCurves(options){
 const xs=[],ys=[];
 for(const c of options.curves||[])for(let i=0;i<=300;i++){const x=options.xmin+(options.xmax-options.xmin)*i/300;if(x<(c.domainMin??-Infinity)||x>(c.domainMax??Infinity))continue;const y=c.fn(x);if(Number.isFinite(y)&&Math.abs(y)<=10000){xs.push(x);ys.push(y);}}
 for(const p of options.points||[])if(Number.isFinite(p.x)&&Number.isFinite(p.y)){xs.push(p.x);ys.push(p.y);}
 if(!xs.length)throw Error('Mostre uma curva válida para ajustar a janela.');
 ys.sort((a,b)=>a-b);const low=ys[Math.floor((ys.length-1)*.02)],high=ys[Math.ceil((ys.length-1)*.98)];
 const xmin=Math.min(...xs),xmax=Math.max(...xs),xp=Math.max(.5,(xmax-xmin)*.06),yp=Math.max(.5,(high-low)*.12);
 return {xmin:Math.max(-10000,xmin-xp),xmax:Math.min(10000,xmax+xp),ymin:Math.max(-10000,low-yp),ymax:Math.min(10000,high+yp)};
}
export const histories=new WeakMap();
