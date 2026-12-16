import {bindExpressionPreview,compositionPreview} from "./function-preview.js";
import {latexExpression} from "./function-latex.js";
import {explorationState} from './function-exploration-state.js';
import {compileExpression} from './function-math.js';
import {graphGeometry,xml,decimal} from './plot.js';
import {derivativeAt,integrate,inverseOn,piecewise,fourDecimals} from './function-explorations-math.js';
const modes={none:'Só gráfico',transform:'Transformações',compose:'Composta',inverse:'Inversa',pieces:'Por partes',tangent:'Derivada e tangente',integral:'Integral e área'};
export function mountExplorations({svg,redraw,free,settings,onSettings}){
 const desktop=matchMedia('(min-width: 901px) and (pointer: fine)');
 const panel=document.createElement('section');panel.className='function-experiments';panel.setAttribute('aria-label','Explorações de funções');
 panel.innerHTML=`<div class="exploration-heading"><label for="exploration-mode">Explorar<select id="exploration-mode">${Object.entries(modes).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label><label for="exploration-source">Curva selecionada<select id="exploration-source"></select></label><span class="exploration-hint">Clique perto de uma curva para selecioná-la.</span></div><div class="exploration-fields"></div><div class="composition-formula" role="status" aria-label="Resultado da composta" hidden></div><div class="exploration-legend" aria-label="Curvas da exploração"></div><p class="exploration-result" role="status"></p>`;
 const nav=document.createElement('nav');nav.className='exploration-shortcuts';nav.setAttribute('aria-label','Escolher exploração');
 nav.innerHTML=Object.entries(modes).map(([key,label])=>`<button type="button" data-mode="${key}" aria-pressed="false">${label}</button>`).join('')+'<button type="button" class="sidebar-toggle" aria-controls="lab-controls" aria-expanded="true">Recolher painel</button>';
 const stage=document.querySelector('.function-lab .stage-column');
 const lab=document.querySelector('.function-lab'),controls=document.querySelector('#lab-controls');
 let collapsed=false,origin=null,comparison=null,actionRow=null;
 const toggle=nav.querySelector('.sidebar-toggle');
 toggle.onclick=e=>{e.stopPropagation();collapsed=!collapsed;sidebar();toggle.focus();};
 function sidebar(){lab.classList.toggle('sidebar-collapsed',desktop.matches&&collapsed);toggle.textContent=collapsed?'Mostrar painel':'Recolher painel';toggle.setAttribute('aria-expanded',String(!collapsed));}
 function compact(){
  const familyLabel=controls.querySelector('label[for="family"]>span');if(familyLabel)familyLabel.textContent=desktop.matches?'Família':'Família da função';
  const syntax=controls.querySelector('.syntax-help p');if(syntax){syntax.dataset.originalText??=syntax.textContent;syntax.textContent=desktop.matches?'Use x^2 ou LaTeX: \\frac{x}{2}, \\sqrt{x}, x^{2}, \\sin(x) e \\pi. Confirme com Enter. Domínio vazio mantém o domínio natural.':syntax.dataset.originalText;}
  if(!desktop.matches){for(const box of [origin,comparison])if(box)box.replaceWith(...Array.from(box.children).slice(1));origin=comparison=null;return;}

  controls.querySelectorAll('.expression-field input').forEach(bindExpressionPreview);
  stage.querySelectorAll('.plot-curve-chip').forEach(chip=>{if(chip.nextElementSibling?.classList.contains('base-curve-style'))return;const select=document.createElement('select');select.className='base-curve-style';const key=`base-${chip.dataset.color}`;select.setAttribute('aria-label',`Traço de ${chip.textContent.trim()}`);select.innerHTML=styleOptions(styles[key]||(['solid','dashed','dotted'][Number(chip.dataset.color)%3]));select.onchange=()=>{styles[key]=select.value;persist();redraw();};chip.after(select);});
  if(free||origin)return;
  const end=controls.querySelector('.comparisons'),items=[];
  for(const el of Array.from(controls.children)){if(el===end)break;if(el!==panel)items.push(el);}
  origin=document.createElement('details');origin.className='origin-disclosure';origin.open=mode==='none';origin.innerHTML='<summary>Função de origem</summary>';controls.prepend(origin);origin.append(...items);
  if(end){comparison=document.createElement('details');comparison.className='comparison-disclosure';comparison.innerHTML='<summary>Comparar funções</summary>';end.before(comparison);comparison.append(end);}
 }
 function place(){
  compact();sidebar();
  if(desktop.matches)stage.querySelector('.plot-toolbar')?.append(toggle);else nav.append(toggle);
  if(desktop.matches&&!actionRow){const toolbar=stage.querySelector('.function-view-toolbar'),exports=stage.querySelector('.export-toolbar');if(toolbar&&exports){actionRow=document.createElement('div');actionRow.className='function-view-actions';toolbar.before(actionRow);actionRow.append(toolbar,exports);}}
  if(!desktop.matches&&actionRow){actionRow.replaceWith(...actionRow.children);actionRow=null;}
  if(!desktop.matches){panel.remove();nav.remove();return;}
  if(stage.classList.contains('expanded-visual')){stage.prepend(nav);nav.after(panel);}else{document.querySelector('.function-lab .workspace').before(nav);document.querySelector('#lab-controls').prepend(panel);}
 }
 const placement=new MutationObserver(place);placement.observe(stage,{attributes:true,attributeFilter:['class']});
 const fields=panel.querySelector('.exploration-fields'),result=panel.querySelector('.exploration-result'),source=panel.querySelector('#exploration-source');
 const config=explorationState(settings);
 let mode=config.mode,selected=config.selected,bases=[],current=null,start=null,drag=null,selectedByUser=selected!==null;
 const colors=config.colors,visibility=config.visibility,styles=config.styles;
 const values=config.values;let parts=config.parts;
 const persist=()=>onSettings?.({mode,selected,colors:{...colors},visibility:{...visibility},styles:{...styles},values:{...values},parts:parts.map(p=>({...p}))});
 panel.querySelector('#exploration-mode').value=mode;
 const numeric=(key,label,min,max,step='any')=>`<label>${label}<input data-key="${key}" type="number" value="${values[key]}" step="${step}" ${min!==undefined?`min="${min}" max="${max}"`:''}></label>`;
 const slider=(key,label,min,max,step=.1)=>`<label class="exploration-range"><span>${label}</span><input data-key="${key}" type="range" aria-label="${label}" value="${values[key]}" min="${min}" max="${max}" step="${step}"><output data-value="${key}">${values[key]}</output></label>`;
 const transformControl=(key,label,min,max)=>`<div class="transform-control"><div class="transform-control-heading"><label for="transform-${key}"><b>${key}</b><span${['a','b'].includes(key)?' class="visually-hidden"':''}>${label}</span></label><input id="transform-${key}" data-key="${key}" type="number" step="any" min="${min}" max="${max}" value="${values[key]}" aria-label="Valor de ${key} · ${label}"></div><input data-key="${key}" type="range" min="${min}" max="${max}" step="0.1" value="${values[key]}" aria-label="Ajustar ${key} · ${label}"></div>`;
 function styleOptions(value){return [['solid','Contínuo'],['dashed','Tracejado'],['dotted','Pontilhado']].map(([key,label])=>`<option value="${key}" ${value===key?'selected':''}>${label}</option>`).join('');}
 const dashFor={solid:'',dashed:'9 5',dotted:'1 5'};
 function form(){
  panel.classList.toggle('derivative-exploration',mode==='tangent');panel.classList.toggle('transform-exploration',mode==='transform');panel.classList.toggle('piecewise-exploration',mode==='pieces');panel.classList.toggle('integral-exploration',mode==='integral');panel.classList.toggle('composition-exploration',mode==='compose');panel.classList.toggle('inverse-exploration',mode==='inverse');
  nav.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  fields.innerHTML=mode==='transform'?`${transformControl('a','Escala vertical',-4,4)}${transformControl('b','Escala horizontal',-4,4)}${transformControl('h','Deslocamento horizontal',-10,10)}${transformControl('k','Deslocamento vertical',-10,10)}<button type="button" data-reset>Restaurar transformação</button>`:
  mode==='tangent'?`${numeric('x','Ponto x')}${numeric('delta','Δx da secante')}<label class="check"><input type="checkbox" data-derivative ${values.showDerivative?'checked':''}> Mostrar curva da derivada</label>`:
  mode==='integral'?`${numeric('lo','Limite inicial')}${numeric('hi','Limite final')}${slider('n','Retângulos de ponto médio',2,100,1)}`:
  mode==='pieces'?`${parts.map((p,i)=>`<div class="piece-editor" data-piece="${i}"><div class="piece-heading"><strong>Trecho ${i+1}</strong><button type="button" data-remove="${i}" aria-label="Remover trecho ${i+1}" ${parts.length===1?'disabled':''}>Remover</button></div><label class="piece-expression">Expressão ${i+1}<input data-part="expression" value="${xml(p.expression)}" maxlength="240"></label><label class="piece-bound">Início<input type="number" data-part="lo" value="${p.lo}" step="any" aria-label="Início do trecho ${i+1}"></label><label class="piece-bound">Fim<input type="number" data-part="hi" value="${p.hi}" step="any" aria-label="Fim do trecho ${i+1}"></label><label class="check"><input type="checkbox" data-part="left" ${p.left?'checked':''}> Fechar início</label><label class="check"><input type="checkbox" data-part="right" ${p.right?'checked':''}> Fechar fim</label></div>`).join('')}<button type="button" data-add ${parts.length>=5?'disabled':''}>Adicionar trecho</button>`:
  mode==='compose'?`<label>g(x)<input data-key="expression" value="${xml(values.expression)}" maxlength="240" spellcheck="false"></label>${numeric('composeX','Ponto de avaliação x')}<label>Composta<select data-key="order"><option value="fg">f(g(x))</option><option value="gf" ${values.order==='gf'?'selected':''}>g(f(x))</option><option value="both" ${values.order==='both'?'selected':''}>Comparar as duas</option></select></label>`:
  mode==='inverse'?`${numeric('inverseLo','Início do domínio original')}${numeric('inverseHi','Fim do domínio original')}`:'';
  fields.querySelectorAll('[data-part=expression],[data-key=expression]').forEach(bindExpressionPreview);
 }
 function sync(){panel.hidden=!desktop.matches;place();redraw();}
 panel.querySelector('#exploration-mode').onchange=e=>{mode=e.target.value;form();persist();redraw();};
 nav.onclick=e=>{if(e.target.closest('.sidebar-toggle')){collapsed=!collapsed;sidebar();if(collapsed)toggle.focus();return;}const button=e.target.closest('[data-mode]');if(!button)return;mode=button.dataset.mode;collapsed=false;sidebar();controls.scrollTop=0;if(origin)origin.open=mode==='none';panel.querySelector('#exploration-mode').value=mode;form();persist();redraw();};
 source.onchange=()=>choose(Number(source.value));
 panel.addEventListener('input',e=>{
  const el=e.target;if(!el.dataset.key&&!el.dataset.part&&!el.hasAttribute('data-derivative'))return;if(el.type==='number'&&(el.value===''||el.validity.badInput))return;if(el.dataset.key){const key=el.dataset.key;values[key]=key==='expression'&&desktop.matches?latexExpression(el.value):['expression','order'].includes(key)?el.value:Number(el.value);panel.querySelector(`[data-value="${key}"]`)?.replaceChildren(document.createTextNode(el.value));panel.querySelectorAll(`input[data-key="${key}"]`).forEach(other=>{if(other!==el)other.value=el.value;});}
  if(el.dataset.part){const part=parts[+el.closest('[data-piece]').dataset.piece];part[el.dataset.part]=el.dataset.part==='expression'&&desktop.matches?latexExpression(el.value):el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value;}
  if(el.hasAttribute('data-derivative'))values.showDerivative=el.checked;
  persist();redraw();
 });
 panel.addEventListener('change',e=>{const styleKey=e.target.dataset.explorationStyle;if(styleKey){styles[styleKey]=e.target.value;persist();redraw();return;}const visibleKey=e.target.dataset.explorationVisible;if(visibleKey){visibility[visibleKey]=e.target.checked;persist();redraw();panel.querySelector(`[data-exploration-visible="${visibleKey}"]`)?.focus({preventScroll:true});return;}const key=e.target.dataset.explorationColor;if(key&&/^#[0-9a-f]{6}$/i.test(e.target.value)){colors[key]=e.target.value;persist();redraw();}});
 panel.addEventListener('keydown',e=>{
  const el=e.target;if(e.isComposing||e.key!=='Enter'||el.tagName!=='INPUT'||['range','checkbox'].includes(el.type))return;
  e.preventDefault();
  if(el.type==='number'&&(el.value===''||!el.checkValidity())){el.reportValidity();return;}
  if(el.type==='number'&&(['x','delta','composeX'].includes(el.dataset.key)||mode==='integral'&&['lo','hi'].includes(el.dataset.key)))el.value=Number(el.value).toFixed(4);
  el.dispatchEvent(new Event('input',{bubbles:true}));
  el.blur();
 });
 panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-reset'))Object.assign(values,{a:1,b:1,h:0,k:0});else if(b.hasAttribute('data-add')){const lo=Number(parts.at(-1).hi);parts.push({expression:'x',lo,hi:lo+5,left:!parts.at(-1).right,right:true});}else if(b.dataset.remove!==undefined)parts.splice(+b.dataset.remove,1);else return;form();persist();redraw();});
 function choose(id){selected=id;selectedByUser=true;persist();redraw();if(collapsed)return;if(origin&&id===0&&!free)origin.open=true;else if(comparison)comparison.open=true;const input=document.querySelector(id===0&&!free?'#value-a':`#expression-${id-(free?0:1)}`);input?.focus({preventScroll:true});input?.scrollIntoView({block:'nearest'});}
 function decorate(o){
  current=o;bases=o.curves.filter(c=>c.sourceIndex!==undefined);if(!desktop.matches){panel.hidden=true;return o;}
  o.curves=o.curves.map(c=>styles[`base-${c.sourceIndex}`]?{...c,dash:dashFor[styles[`base-${c.sourceIndex}`]]}:c);
  panel.hidden=false;const selectedCurve=bases.find(c=>c.sourceIndex===selected)||bases[0];selected=selectedCurve?.sourceIndex??null;
  const choice=bases.map(c=>`<option value="${c.sourceIndex}" ${c===selectedCurve?'selected':''}>${xml(c.label)}</option>`).join('');if(source.innerHTML!==choice)source.innerHTML=choice;source.disabled=!bases.length;
  document.querySelectorAll('.expression-row,.main-equation').forEach(el=>el.classList.remove('selected-expression'));
  if(selectedByUser){const input=document.querySelector(selected===0&&!free?'.main-equation':`#expression-${selected-(free?0:1)}`);(input?.closest('.expression-row')||input)?.classList.add('selected-expression');}
  o={...o,curves:o.curves.map(c=>({...c,selected:selectedByUser&&c===selectedCurve})),points:[...(o.points||[])],graphMarks:[],shading:[]};
  result.classList.remove('error');result.textContent='';const formula=panel.querySelector('.composition-formula');formula.hidden=true;formula.replaceChildren();panel.querySelector('.exploration-legend').innerHTML='';
  stage.querySelectorAll('.base-curve-style').forEach(select=>{const key=`base-${select.previousElementSibling.dataset.color}`;if(styles[key])select.value=styles[key];});
  if(mode==='none')return o;
  try{
   if(!selectedCurve&&mode!=='pieces')throw Error('Mostre uma função válida para iniciar a exploração.');
   const fn=x=>x<(selectedCurve?.domainMin??-Infinity)||x>(selectedCurve?.domainMax??Infinity)?NaN:selectedCurve.fn(x);
   let lastCurveKey='';
   const add=(fn,name,color='#8b2de2',extra={})=>{lastCurveKey=extra.visibilityKey||`${mode}-${o.curves.filter(c=>c.sourceIndex===undefined).length}`;o.curves.push({fn,name,label:name,color,visibilityKey:lastCurveKey,...extra});};
   const mark=(x,y,open=false,color='#8b2de2',label='')=>{if(Number.isFinite(y))o.graphMarks.push({x,y,open,color,label,visibilityKey:lastCurveKey});};
   if(mode==='transform'){
    const {a,b,h,k}=values;add(x=>a*fn(b*(x-h))+k,'Transformada');
   }else if(mode==='tangent'){
    const {x,delta}=values,y=fn(x),m=derivativeAt(fn,x);add(t=>y+m*(t-x),'Tangente','#e85d04');mark(x,y,false,'#e85d04','T');
    let average='Indefinida: use Δx diferente de zero e um segundo ponto no domínio.';
    if(delta!==0&&Number.isFinite(fn(x+delta))){const sec=(fn(x+delta)-y)/delta;add(t=>y+sec*(t-x),'Secante','#007fbd');mark(x+delta,fn(x+delta));average=fourDecimals(sec);}
    if(values.showDerivative)add(t=>{try{return derivativeAt(fn,t);}catch{return NaN;}},'Derivada numérica');
    result.innerHTML=`<span class="derivative-label">Derivada</span><strong class="derivative-value">f′(${fourDecimals(x)}) ≈ ${fourDecimals(m)}</strong><span class="derivative-label">Tangente</span><span class="tangent-equation">T(x) = ${fourDecimals(m)}x ${y-m*x<0?'−':'+'} ${fourDecimals(Math.abs(y-m*x))}</span><span class="derivative-label">Taxa média</span><strong class="derivative-value">${average}</strong>`;
   }else if(mode==='integral'){
    const {lo,hi,n}=values,{signed,area}=integrate(fn,lo,hi);const count=Math.max(2,Math.min(100,Math.round(n))),a=Math.min(lo,hi),b=Math.max(lo,hi),dx=(b-a)/count;
    let midpoint=0;for(let i=0;i<count;i++){const x=a+i*dx,y=fn(x+dx/2);midpoint+=y*dx;o.shading.push({points:[[x,0],[x,y],[x+dx,y],[x+dx,0]],color:y>=0?'#3e7495':'#e85d04'});}
    o.guides=[...(o.guides||[]),{axis:'x',value:lo},{axis:'x',value:hi}];result.innerHTML=`<span class="integral-label">Integral com sinal</span><strong class="integral-value">≈ ${fourDecimals(signed)}</strong><span class="integral-label">Área geométrica</span><strong class="integral-value">≈ ${fourDecimals(area)}</strong><span class="integral-label">Soma (${count} retângulos)</span><strong class="integral-value">≈ ${fourDecimals(lo>hi?-midpoint:midpoint)}</strong><span class="integral-note">Aproximações numéricas · ponto médio</span>`;
   }else if(mode==='pieces'){
    const p=piecewise(parts);for(const row of p.rows){add(x=>(x>row.lo||row.left&&x===row.lo)&&(x<row.hi||row.right&&x===row.hi)?row.fn(x):NaN,`P(x): ${row.expression}`);mark(row.lo,row.fn(row.lo),!row.left);mark(row.hi,row.fn(row.hi),!row.right);}
    result.textContent='P(x) reúne os trechos. Círculo vazio: extremidade excluída; preenchido: incluída.';
   }else if(mode==='compose'){
    const g=compileExpression(values.expression);add(g,'g(x)','#e40046',{visibilityKey:'compose-aux'});if(values.order!=='gf')add(x=>fn(g(x)),'f(g(x))','#8b2de2',{visibilityKey:'compose-fg'});if(values.order!=='fg')add(x=>g(fn(x)),'g(f(x))','#e85d04',{visibilityKey:'compose-gf'});result.innerHTML=`<span class="relation-label">Composta</span><strong>${values.order==='both'?'f(g(x)) e g(f(x))':values.order==='gf'?'g(f(x))':'f(g(x))'}</strong><span class="relation-label">Ponto x</span><strong>${fourDecimals(values.composeX)}</strong>${values.order!=='gf'?`<span class="relation-label">f(g(x))</span><strong>≈ ${Number.isFinite(fn(g(values.composeX)))?fourDecimals(fn(g(values.composeX))):'indefinida'}</strong>`:''}${values.order!=='fg'?`<span class="relation-label">g(f(x))</span><strong>≈ ${Number.isFinite(g(fn(values.composeX)))?fourDecimals(g(fn(values.composeX))):'indefinida'}</strong>`:''}`;
    formula.hidden=false;
    for(const order of values.order==='both'?['fg','gf']:[values.order]){
     const row=document.createElement('div'),name=document.createElement('span');name.textContent=order==='gf'?'g(f(x)) =':'f(g(x)) =';row.append(name);
     try{const expression=document.createElement('span');expression.innerHTML=compositionPreview(selectedCurve.formulaExpression||selectedCurve.label,values.expression,order,selectedCurve.formulaParameters);row.append(expression);}catch{row.append(document.createTextNode(order==='gf'?'g(f(x))':'f(g(x))'));}
     formula.append(row);
    }
   }else if(mode==='inverse'){
    const inv=inverseOn(fn,values.inverseLo,values.inverseHi);o.curves=o.curves.map(c=>c.sourceIndex===selected?{...c,fn:x=>x<values.inverseLo||x>values.inverseHi?NaN:fn(x)}:c);add(inv.fn,'Inversa numérica');add(x=>x,'y = x','#007fbd');result.innerHTML=`<span class="relation-label">Domínio de f</span><strong>[${fourDecimals(values.inverseLo)}; ${fourDecimals(values.inverseHi)}]</strong><span class="relation-label">Domínio de f⁻¹</span><strong>[${fourDecimals(inv.min)}; ${fourDecimals(inv.max)}]</strong><span class="relation-note">Inversa numérica aproximada. Monotonicidade verificada por amostragem.</span>`;
   }
  }catch(e){result.textContent=e.message;result.classList.add('error');}
  const extras=o.curves.filter(c=>c.sourceIndex===undefined);
  extras.forEach((c,i)=>{if(styles[c.visibilityKey])c.dash=dashFor[styles[c.visibilityKey]];const color=colors[`${mode}-${i}`];if(color){for(const mark of o.graphMarks||[])if(mark.color===c.color)mark.color=color;c.color=color;}});
  panel.querySelector('.exploration-legend').innerHTML=extras.map((c,i)=>`<div class="exploration-curve-option"><label class="exploration-visible"><input type="checkbox" data-exploration-visible="${xml(c.visibilityKey)}" ${visibility[c.visibilityKey]!==false?'checked':''} aria-label="Mostrar ${xml(c.label)}"><span>${xml(c.label)}</span></label><input class="exploration-color-input" type="color" value="${xml(c.color)}" data-exploration-color="${mode}-${i}" aria-label="Cor de ${xml(c.label)}" title="Alterar cor de ${xml(c.label)}"><select class="exploration-style" data-exploration-style="${xml(c.visibilityKey)}" aria-label="Traço de ${xml(c.label)}">${styleOptions(styles[c.visibilityKey]||['solid','dashed','dotted'][(bases.length+i)%3])}</select></div>`).join('');
  o.curves=o.curves.filter(c=>visibility[c.visibilityKey]!==false);o.graphMarks=o.graphMarks.filter(mark=>visibility[mark.visibilityKey]!==false);
  return o;
 }
 function point(e){const m=svg.getScreenCTM();return m?new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()):null;}
 function down(e){if(!desktop.matches||e.button!==0)return;start={x:e.clientX,y:e.clientY};const p=point(e);if(!p||!current)return;const g=graphGeometry(current);
  if(mode==='tangent'&&Math.hypot(p.x-g.X(values.x),p.y-g.Y(bases.find(c=>c.sourceIndex===selected)?.fn(values.x)))<12)drag='x';
  if(mode==='integral'){if(Math.abs(p.x-g.X(values.lo))<10)drag='lo';else if(Math.abs(p.x-g.X(values.hi))<10)drag='hi';}
  if(drag){e.stopImmediatePropagation();e.preventDefault();svg.setPointerCapture(e.pointerId);svg.dataset.dragging='true';}
 }
 function move(e){if(!drag)return;e.stopImmediatePropagation();e.preventDefault();const p=point(e),g=graphGeometry(current);values[drag]=current.xmin+(p.x-g.left)/g.W*(current.xmax-current.xmin);const el=fields.querySelector(`[data-key="${drag}"]`);if(el)el.value=Number(values[drag].toFixed(4));persist();redraw();}
 function up(e){if(drag){drag=null;svg.dataset.dragging='false';if(svg.hasPointerCapture(e.pointerId))svg.releasePointerCapture(e.pointerId);e.stopImmediatePropagation();return;}
  if(!desktop.matches||!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)>5)return;start=null;const p=point(e),g=graphGeometry(current),x=current.xmin+(p.x-g.left)/g.W*(current.xmax-current.xmin);if(x<current.xmin||x>current.xmax)return;
  const nearest=bases.map(c=>({c,d:Math.abs(g.Y(c.fn(x))-p.y)})).filter(v=>Number.isFinite(v.d)).sort((a,b)=>a.d-b.d)[0];if(nearest&&nearest.d<14)choose(nearest.c.sourceIndex);
 }
 const cancel=()=>{drag=null;start=null;svg.dataset.dragging='false';};
 svg.addEventListener('pointercancel',cancel,true);
 const resize=()=>{if(!desktop.matches){drag=null;document.querySelectorAll('.selected-expression').forEach(el=>el.classList.remove('selected-expression'));}sync();};
 desktop.addEventListener('change',resize);for(const [type,fn] of [['pointerdown',down],['pointermove',move],['pointerup',up]])svg.addEventListener(type,fn,true);
 form();
 place();
 return {decorate,cleanup(){lab.classList.remove('sidebar-collapsed');placement.disconnect();nav.remove();if(actionRow)actionRow.replaceWith(...actionRow.children);svg.removeEventListener('pointercancel',cancel,true);desktop.removeEventListener('change',resize);for(const [type,fn]of [['pointerdown',down],['pointermove',move],['pointerup',up]])svg.removeEventListener(type,fn,true);panel.remove();}};
}
