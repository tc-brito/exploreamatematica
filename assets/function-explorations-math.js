import {compileExpression,finiteInput} from './function-math.js';
export function derivativeAt(fn,x){
 const h=1e-4*Math.max(1,Math.abs(x)),y=fn(x),left=(y-fn(x-h))/h,right=(fn(x+h)-y)/h;
 if(![y,left,right].every(Number.isFinite)||Math.abs(left-right)>1e-2*Math.max(1,Math.abs(left),Math.abs(right)))throw Error('Derivada indefinida ou não confiável neste ponto. Escolha outro x.');
 return (fn(x+h/2)-fn(x-h/2))/h;
}
export function integrate(fn,a,b){
 if(![a,b].every(Number.isFinite))throw Error('Informe limites finitos.');
 if(a===b)return {signed:0,area:0};
 const sign=a>b?-1:1,lo=Math.min(a,b),hi=Math.max(a,b);
 const quadrature=absolute=>{
  const f=x=>{const y=fn(x);if(!Number.isFinite(y))throw Error('A função não está definida em todo o intervalo. Divida o intervalo.');return absolute?Math.abs(y):y;};
  const sim=(a,b,fa,fm,fb)=>(b-a)*(fa+4*fm+fb)/6;
  const step=(a,b,fa,fm,fb,whole,tol,depth)=>{const m=(a+b)/2,l=f((a+m)/2),r=f((m+b)/2),L=sim(a,m,fa,l,fm),R=sim(m,b,fm,r,fb),error=L+R-whole;if(Math.abs(error)<=15*tol)return L+R+error/15;if(!depth)throw Error('A integral não convergiu. Verifique singularidades ou reduza o intervalo.');return step(a,m,fa,l,fm,L,tol/2,depth-1)+step(m,b,fm,r,fb,R,tol/2,depth-1);};
  // Several initial panels avoid aliasing oscillatory functions.
  let sum=0;for(let i=0;i<32;i++){const x=lo+(hi-lo)*i/32,y=lo+(hi-lo)*(i+1)/32,fa=f(x),fm=f((x+y)/2),fb=f(y);sum+=step(x,y,fa,fm,fb,sim(x,y,fa,fm,fb),1e-7/32,14);}return sum;
 };
 return {signed:sign*quadrature(false),area:quadrature(true)};
}
export function inverseOn(fn,a,b){
 if(!Number.isFinite(a)||!Number.isFinite(b)||a>=b)throw Error('Use um intervalo da função original com início menor que o fim.');
 const ys=Array.from({length:513},(_,i)=>fn(a+(b-a)*i/512));
 if(!ys.every(Number.isFinite))throw Error('A função precisa estar definida em todo o intervalo da inversa.');
 const increasing=ys.at(-1)>ys[0];
 if(ys.some((y,i)=>i&&(increasing?y<=ys[i-1]:y>=ys[i-1])))throw Error('A função não é estritamente monótona neste intervalo. Restrinja o domínio, por exemplo x ≥ 0 para x².');
 const fnInverse=y=>{if(y<Math.min(ys[0],ys.at(-1))||y>Math.max(ys[0],ys.at(-1)))return NaN;let lo=a,hi=b;for(let i=0;i<60;i++){const m=(lo+hi)/2;if((fn(m)<y)===increasing)lo=m;else hi=m;}return (lo+hi)/2;};
 return {fn:fnInverse,min:Math.min(ys[0],ys.at(-1)),max:Math.max(ys[0],ys.at(-1))};
}
export function piecewise(parts){
 const rows=parts.map(p=>{const lo=finiteInput(p.lo),hi=finiteInput(p.hi);if(lo>=hi)throw Error('Cada trecho precisa ter início menor que o fim.');return {...p,lo,hi,fn:compileExpression(p.expression)};}).sort((a,b)=>a.lo-b.lo);
 rows.forEach((p,i)=>{const prev=rows[i-1];if(prev&&(p.lo<prev.hi||(p.lo===prev.hi&&prev.right&&p.left)))throw Error('Os intervalos dos trechos não podem se sobrepor, inclusive nas extremidades fechadas.');});
 return {rows,fn:x=>{const p=rows.find(p=>(x>p.lo||p.left&&x===p.lo)&&(x<p.hi||p.right&&x===p.hi));return p?p.fn(x):NaN;}};
}

export function fourDecimals(value){
 return (Math.abs(value)<.00005?0:value).toLocaleString('pt-BR',{minimumFractionDigits:4,maximumFractionDigits:4,useGrouping:false});
}
