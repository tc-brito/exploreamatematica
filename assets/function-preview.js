import {compileExpression} from './function-math.js';
import {latexExpression} from './function-latex.js';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function expressionPreview(source){
 const ast=compileExpression(latexExpression(source),{a:1,b:1,c:1,d:1}).ast;
 return mathPreview(ast);
}
function mathPreview(ast){
 const par=n=>`<mrow><mo>(</mo>${render(n)}<mo>)</mo></mrow>`;
 function render(n){
  if(n.op==='num')return `<mn>${esc(n.v)}</mn>`;
  if(n.op==='parameter')return `<mi>${esc(n.v)}</mi>`;
  if(['x','pi','e'].includes(n.op))return `<mi>${n.op==='pi'?'π':n.op}</mi>`;
  if(n.op==='/')return `<mfrac>${render(n.a)}${render(n.b)}</mfrac>`;
  if(n.op==='^')return `<msup>${['num','x','parameter','pi','e','call'].includes(n.a.op)?render(n.a):par(n.a)}${render(n.b)}</msup>`;
  if(n.op==='call'){if(['sqrt','raiz'].includes(n.fn))return `<msqrt>${render(n.a)}</msqrt>`;if(n.fn==='abs')return `<mrow><mo>|</mo>${render(n.a)}<mo>|</mo></mrow>`;return `<mrow><mi mathvariant="normal">${esc(n.fn)}</mi>${par(n.a)}</mrow>`;}
  if(['neg','pos'].includes(n.op))return `<mrow><mo>${n.op==='neg'?'−':'+'}</mo>${['+','-'].includes(n.a.op)?par(n.a):render(n.a)}</mrow>`;
  const child=(v,right)=>n.op==='*'&&['+','-'].includes(v.op)||right&&n.op==='-'&&['+','-'].includes(v.op)?par(v):render(v);
  return `<mrow>${child(n.a,false)}<mo>${n.op==='*'?'·':n.op==='-'?'−':'+'}</mo>${child(n.b,true)}</mrow>`;
 }
 return `<math xmlns="http://www.w3.org/1998/Math/MathML" display="inline">${render(ast)}</math>`;
}

export function compositionPreview(outer,inner,order='fg',parameters={}){
 const f=compileExpression(latexExpression(outer),parameters).ast,g=compileExpression(latexExpression(inner)).ast;
 const resolve=n=>n.op==='parameter'?{op:'num',v:Number(parameters[n.v])}:{...n,...(n.a?{a:resolve(n.a)}:{}),...(n.b?{b:resolve(n.b)}:{})};
 const substitute=(n,replacement)=>n.op==='x'?replacement:{...n,...(n.a?{a:substitute(n.a,replacement)}:{}),...(n.b?{b:substitute(n.b,replacement)}:{})};
 return mathPreview(order==='gf'?substitute(g,resolve(f)):substitute(resolve(f),g));
}

export function bindExpressionPreview(input){
 if(input.dataset.mathPreview)return;
 input.dataset.mathPreview='true';
 const preview=document.createElement('div');preview.className='function-expression-preview';preview.setAttribute('aria-label','Prévia da expressão');
 input.closest('label').after(preview);
 const tools=document.createElement('div');tools.className='latex-entry-tools';tools.setAttribute('role','group');tools.setAttribute('aria-label','Inserir expressão em LaTeX');
 for(const [label,before,after] of [['Raiz','\\sqrt{','}'],['Fração','\\frac{','}{2}'],['Potência','{','}^{2}'],['Seno','\\sin(',')'],['Cosseno','\\cos(',')'],['Tangente','\\tan(',')'],['Logaritmo','\\log(',')'],['Módulo','\\left|','\\right|'],['π','\\pi','']]){
  const button=document.createElement('button');button.type='button';button.textContent=({Seno:'sen',Cosseno:'cos',Tangente:'tan',Logaritmo:'log',Módulo:'|x|',Potência:'xⁿ'})[label]||label;button.title=label;button.setAttribute('aria-label','Inserir '+label.toLowerCase()+' em LaTeX');
  button.addEventListener('click',()=>{const start=input.selectionStart??input.value.length,end=input.selectionEnd??start,selected=label==='π'?'':input.value.slice(start,end)||'x';input.setRangeText(before+selected+after,start,end,'end');input.focus();input.setSelectionRange(start+before.length,start+before.length+selected.length);input.dispatchEvent(new Event('input',{bubbles:true}));});tools.append(button);
 }
 preview.before(tools);
 const update=()=>{const desktop=matchMedia('(min-width:901px) and (pointer:fine)').matches;preview.hidden=!desktop||!input.value.trim();if(preview.hidden)return;try{preview.innerHTML=(input.dataset.key==='expression'?'<span>g(x) = </span>':'')+expressionPreview(input.value);}catch{preview.textContent=input.value.includes('\\sqrt')?'Complete a raiz: \\sqrt{x} ou use o botão Raiz.':'Complete a expressão para ver a prévia.';}};
 input.addEventListener('input',update);update();
}
