import {createHistory,fitCurves,histories} from "./function-workspace.js";
import { latexExpression } from "./function-latex.js";
import { mountExplorations } from "./function-explorations.js";
import { bindFunctionsAR } from "./functions-ar.js";
import { expandButton, bindExpandedView } from "./view-tools.js";
import { findSpecialPoints } from "./graph-analysis.js";
import {
  FAMILIES,
  PALETTE,
  PARAMS,
  makeCurve,
  makeExpression,
  familyValue,
  familyFormula,
  familyMathML,
  trigSummaryMathML,
  familyError,
  naturalDomain,
  period,
  familyBreaks,
  trigBounds,
  compileExpression,
  finiteInput,
  piLabel,
} from "./function-math.js";
import {
  drawGraph,
  attachTrace,
  attachGraphZoom,
  attachGraphPan,
  downloadGraph,
  xml,
  decimal,
} from "./plot.js";
import { cmToPixels, zoomWindow } from "./plot-utils.js";
const names = ["f", "g", "h", "p", "q", "r"];
const field = (id, label, value, extra = "") =>
  `<label class="field compact-field" for="${id}"><span>${label}</span><input id="${id}" value="${xml(value)}" ${extra}></label>`;
const numeric = (id, label, value, extra = "") =>
  field(id, label, value, 'type="number" step="any" ' + extra);
function viewportFields(o) {
  return `<div class="field-grid">${[
    ["xmin", "x mínimo"],
    ["xmax", "x máximo"],
    ["ymin", "y mínimo"],
    ["ymax", "y máximo"],
  ]
    .map(([k, l]) => field("window-" + k, l, decimal(o[k], 5)))
    .join(
      "",
    )}</div><button id="apply-window" class="wide-button">Aplicar janela</button><p class="small error" id="window-error" role="status"></p>`;
}
export function expressionCurve(q, parameters = {}) {
  const fn = compileExpression(q.expression, parameters);
  const min =
      String(q.min ?? "").trim() === "" ? -Infinity : finiteInput(q.min),
    max = String(q.max ?? "").trim() === "" ? Infinity : finiteInput(q.max);
  if (min >= max) throw Error("O início do domínio deve ser menor que o fim.");
  return (x) => (x < min || x > max ? NaN : fn(x));
}
export function mountFunctions(ctx) {
  const { $, select, check, shell, common, render, state, toast } = ctx,
    s = state.functions,
    free = s.mode === "free";
  const desktopControls=()=>matchMedia('(min-width:901px) and (pointer:fine)').matches;
  if(!histories.has(state))histories.set(state,createHistory(s));
  const history=histories.get(state);
  s.active = 0;
  const c = s.curves[0],
    f = s.free,
    rows = free ? f.equations : s.comparisons,
    windowState = free ? f : s,
    pinned = free ? f.points : (s.points ||= []);
  let experiments;
  let options,
    raf = 0,
    previous = 0,
    paletteTarget = null;
  const playing = new Map();
  const nav = `<div class="function-tabs" role="group" aria-label="Modo do laboratório"><button id="mode-families" class="${!free ? "selected" : ""}" aria-pressed="${!free}">Famílias de funções</button><button id="mode-free" class="${free ? "selected" : ""}" aria-pressed="${free}">Gráfico para avaliações</button></div>`;
  const controls = free ? assessmentControls() : familyControls();
  $("#main").innerHTML = shell(
    "Funções",
    free
      ? "Prepare gráficos claros para suas avaliações."
      : "Escolha uma família, experimente os coeficientes e compare.",
    controls,
    `<div class="plot-toolbar"><div class="plot-curves" id="plot-curves" aria-label="Cores das funções">${(!free
      ? [c]
      : []
    )
      .concat(rows)
      .map(
        (q, i) =>
          `<button class="plot-curve-chip" data-color="${i}" aria-label="Escolher cor de ${names[i]}" aria-expanded="false"><i style="background:${q.color}"></i><span id="chip-label-${i}">${names[i]}(x)</span></button>`,
      )
      .join(
        "",
      )}</div><div id="color-palette" class="plot-palette" hidden role="group" aria-label="Escolha uma cor">${PALETTE.map(([color, label]) => `<button data-palette-color="${color}" style="--swatch:${color}" aria-label="${label}" title="${label}"><i></i></button>`).join("")}<button id="close-palette" aria-label="Fechar cores">×</button></div></div>
 <div class="graph-summary" id="graph-summary"></div><div class="stage graph-stage ${free ? "exam-stage" : ""}"><svg id="function-graph" role="img" tabindex="0" aria-label="Gráfico de funções"></svg></div><div class="studio-toolbar function-view-toolbar"><span>Arraste para mover · Role ou faça pinça para dar zoom · Ímã nas interseções</span><div role="group" aria-label="Controles da visualização"><button id="graph-minus" title="Reduzir zoom" aria-label="Reduzir zoom do gráfico">−</button><button id="graph-reset" title="Restaurar janela" aria-label="Restaurar janela do gráfico">↺</button><button id="graph-plus" title="Ampliar zoom" aria-label="Ampliar zoom do gráfico">+</button>${expandButton()}<button id="functions-ar" title="Ver gráfico em realidade aumentada" aria-label="Ver gráfico em realidade aumentada" aria-haspopup="dialog">AR</button></div></div><div class="export-toolbar"><button id="export-svg">↓ SVG vetorial</button><button id="export-png">↓ PNG</button></div>`,
    nav,
  );
  $(".lab").classList.add("function-lab");
  $("#lab-controls").classList.add("extended-controls", "function-controls");
  $("#mode-families").onclick = () => {
    s.mode = "families";
    render();
  };
  $("#mode-free").onclick = () => {
    s.mode = "free";
    render();
  };
  function equationRows() {
    return (
      rows
        .map(
          (q, i) =>
            `<div class="expression-row"><label class="expression-field" for="expression-${i}"><span>${names[i + (free ? 0 : 1)]}(x) =</span><input id="expression-${i}" value="${xml(q.expression)}" maxlength="240" placeholder="Digite uma função" autocomplete="off" spellcheck="false"></label><div class="expression-switches">${check("visible-" + i, "Mostrar", q.visible)}${free ? check("equation-" + i, "Mostrar equação", q.showEquation) : ""}<button data-remove-expression="${i}" aria-label="Remover função ${names[i + (free ? 0 : 1)]}" ${rows.length === 1 ? "disabled" : ""}>×</button></div>${free ? `<div class="equation-domain"><span>Domínio de x</span>${field("min-" + i, "Mínimo", q.min, 'placeholder="−∞" aria-label="Início do domínio de ' + names[i] + '"')}${field("max-" + i, "Máximo", q.max, 'placeholder="+∞" aria-label="Fim do domínio de ' + names[i] + '"')}</div>${numeric("stroke-" + i, "Espessura da curva (pt)", q.strokeWidth ?? 1, 'min="0.25" max="6" step="0.25"')}` : ""}<p class="small error" id="expression-error-${i}" role="status"></p></div>`,
        )
        .join("") +
      `<button id="add-expression" class="wide-button" ${rows.length >= 5 ? "disabled" : ""}>＋ Adicionar função <span>${rows.length}/5</span></button>`
    );
  }
  function familyControls() {
    return `<div class="control-title">Comece pela família</div>${select("family", "Família da função", FAMILIES, c.type)}${
      c.type === "trigonometrica"
        ? select(
            "trig",
            "Razão trigonométrica",
            [
              ["sin", "Seno"],
              ["cos", "Cosseno"],
              ["tan", "Tangente"],
            ],
            c.trig,
          )
        : ""
    }<div class="main-equation"><span class="symbolic-formula">${familyMathML(c)}</span>${check("main-visible", "Mostrar", c.visible)}</div><div class="parameters">${PARAMS[c.type].map(([k, l, min, max, step]) => `<div class="parameter"><label for="coef-${k}"><b>${k}</b><span>${l}</span></label><div class="parameter-values"><input type="range" id="coef-${k}" min="${Math.min(min, c[k])}" max="${Math.max(max, c[k])}" step="${step}" value="${c[k]}" aria-label="Coeficiente ${k}"><input type="number" id="value-${k}" step="any" value="${Number(c[k].toFixed(4))}" aria-label="Valor de ${k}"><button id="play-${k}" aria-label="Animar coeficiente ${k}" aria-pressed="false">▶</button></div></div>`).join("")}</div><button id="stop-animation" class="text-button compact-pause">Pausar animações</button><p class="small error" id="family-error" role="status"></p><details class="control-section main-domain"><summary>Domínio da função principal</summary><p id="natural-domain" class="small"></p>${check("limit-domain", "Limitar intervalo", c.domain)}<div id="main-domain-fields" class="field-grid" ${c.domain ? "" : "hidden"}>${numeric("domain-min", "Início", c.min)}${numeric("domain-max", "Fim", c.max)}</div></details><div class="control-section comparisons"><h2>Comparar com outras funções</h2><p class="small">Digite até 5 expressões. Use a, b, c e d para acompanhar os coeficientes.</p>${equationRows()}<button id="clear-functions" class="wide-button">Limpar funções</button></div><details class="control-section"><summary>Janela do gráfico</summary>${viewportFields(s)}</details>${axisPositions()}${specialControls()}<div id="point-list">${pointList()}</div>`;
  }
  function assessmentControls() {
    return `<div class="control-title">Gráfico para avaliações</div>${equationRows()}<details class="syntax-help"><summary>Como escrever as funções</summary><p class="small">Use x^2, 2x, sen(x), cos(x), tan(x), sqrt(x), ln(x), log(x) e |x|. Use pi para π. Domínio vazio mantém o domínio natural.</p></details><details class="control-section"><summary>Janela do gráfico</summary>${viewportFields(f)}</details><details class="control-section"><summary>Eixos e tipografia</summary><div class="field-grid">${field("xlabel", "Nome do eixo x", f.xlabel, 'maxlength="30"')}${field("ylabel", "Nome do eixo y", f.ylabel, 'maxlength="30"')}</div>${axisPositions()}${field("x-step", "Passo do eixo x", f.xstep, 'placeholder="Automático · ex.: 1 ou pi/2"')}${field("y-step", "Passo do eixo y", f.ystep, 'placeholder="Automático · ex.: 1 ou 0,5"')}<p id="step-error" class="small error" role="status"></p>${select(
      "tick-mode",
      "Valores nos eixos",
      [
        ["regular", "Graduação regular"],
        ["points", "Apenas pontos destacados"],
      ],
      f.tickMode,
    )}${check("show-origin", "Mostrar zero na origem", f.showOrigin)}${check("axes-bold", "Nomes dos eixos em negrito", f.axesBold)}${check("radians", "Eixo x em radianos", f.radians)}${check("grid", "Mostrar malha", f.grid)}<p class="small">Fonte: Calibri, quando instalada; alternativa sem serifa nos demais dispositivos. Nomes dos eixos sem itálico.</p></details>${specialControls()}<details class="control-section" id="points-panel"><summary>Inserir coordenadas</summary><div class="field-grid">${field("point-x", "Coordenada x", "0")}${field("point-y", "Coordenada y", "0")}</div>${field("point-label", "Nome do ponto (opcional)", "", 'maxlength="24"')}${check("point-project", "Projeções nos eixos", true)}${check("point-axis-values", "Valores do ponto nos eixos", true)}${check("point-coordinates", "Coordenadas junto ao ponto", true)}<button id="add-point" class="wide-button" ${f.points.length >= 12 ? "disabled" : ""}>＋ Inserir ponto</button><p class="small error" id="point-error" role="status"></p><div id="point-list">${pointList()}</div></details><details class="control-section" open><summary>Tamanho da figura · cm</summary><div class="field-grid">${numeric("width-cm", "Largura (cm)", f.widthCm, 'min="6" max="30"')}${numeric("height-cm", "Altura (cm)", f.heightCm, 'min="4" max="25"')}</div><button id="apply-size" class="wide-button">Aplicar tamanho</button><p class="small error" id="size-error" role="status"></p><p class="small">Fundo transparente · SVG em tamanho físico · PNG a 300 dpi.</p></details>`;
  }
  function specialControls() {
    return `<details class="control-section" id="special-panel"><summary>Fixar pontos especiais</summary>${select(
      "special-kind",
      "Tipo de ponto",
      [
        ["intersections", "Interseções"],
        ["roots", "Zeros das funções"],
        ["extrema", "Máximos e mínimos"],
      ],
      "intersections",
    )}<button id="find-special" class="wide-button">Localizar na janela atual</button><p class="small">Fixe pontos para incluí-los no SVG e no PNG. As coordenadas fixadas permanecem mesmo ao modificar a função.</p><div id="special-results" aria-live="polite"></div></details>`;
  }
  function positionButtons(target, label) {
    return `<div class="label-position" role="group" aria-label="Posição de ${xml(label)}"><span>${xml(label)}</span><div>${[
      ["left", "M19 12H5m6-6-6 6 6 6", "esquerda"],
      ["up", "M12 19V5m-6 6 6-6 6 6", "cima"],
      ["down", "M12 5v14m-6-6 6 6 6-6", "baixo"],
      ["right", "M5 12h14m-6-6 6 6-6 6", "direita"],
      ["reset", "M5 9a7 7 0 1 1 0 6M5 4v5h5", "posição inicial"],
    ]
      .map(
        ([dir, icon, text]) =>
          `<button type="button" data-label-target="${target}" data-label-dir="${dir}" aria-label="Mover ${xml(label)} para ${text}" title="${text}"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icon}"/></svg></button>`,
      )
      .join("")}</div></div>`;
  }
  function axisPositions() {
    return `<details class="text-positions"><summary>Posição dos nomes dos eixos</summary>${positionButtons("x", "nome do eixo x")}${positionButtons("y", "nome do eixo y")}<p class="small">As setas movem apenas o texto. O botão de restaurar retorna à posição inicial.</p></details>`;
  }
  function bindPositions() {
    document.querySelectorAll("[data-label-target]").forEach(
      (el) =>
        (el.onclick = () => {
          const target = el.dataset.labelTarget,
            dir = el.dataset.labelDir;
          const valueTarget=target.match(/^value-([xy])-(\d+)$/);
          const isPoint = target.startsWith("point-");
          const obj = valueTarget ? pinned[+valueTarget[2]] : isPoint ? pinned[Number(target.slice(6))] : windowState;
          const prefix = valueTarget ? valueTarget[1]+'Value' : isPoint ? "label" : target + "label";
          if (!obj) return;
          for (const [suffix, delta] of [
            ["Dx", dir === "left" ? -4 : dir === "right" ? 4 : 0],
            ["Dy", dir === "up" ? -4 : dir === "down" ? 4 : 0],
          ])
            obj[prefix + suffix] =
              dir === "reset"
                ? 0
                : Math.max(
                    -200,
                    Math.min(200, (obj[prefix + suffix] || 0) + delta),
                  );
          if(valueTarget){const axis=valueTarget[1];for(const p of pinned)if(Math.abs(p[axis]-obj[axis])<1e-9){p[prefix+'Dx']=obj[prefix+'Dx'];p[prefix+'Dy']=obj[prefix+'Dy'];}}
          draw();
        }),
    );
  }
  function refreshPoints() {
    $("#point-list").innerHTML = pointList();
    bindPositions();
    document.querySelectorAll('[data-point-option]').forEach(el=>el.onchange=()=>{const index=el.dataset.pointIndex,key=el.dataset.pointOption;pinned[+index][key]=el.checked;refreshPoints();draw();document.querySelector(`[data-point-index="${index}"][data-point-option="${key}"]`)?.focus({preventScroll:true});});
    if ($("#add-point")) $("#add-point").disabled = pinned.length >= 12;
    document.querySelectorAll("[data-remove-point]").forEach(
      (el) =>
        (el.onclick = () => {
          pinned.splice(+el.dataset.removePoint, 1);
          refreshPoints();
          draw();
        }),
    );
  }
  function pointPositions(p,i){
    const name=p.label||'P'+(i+1),showValues=p.axisValues!==false;
    return `${p.label||(p.showCoordinates??!p.label)?positionButtons('point-'+i,'texto de '+name):''}${showValues&&Math.abs(p.x)>1e-9?positionButtons('value-x-'+i,'valor x de '+name):''}${showValues&&Math.abs(p.y)>1e-9?positionButtons('value-y-'+i,'valor y de '+name):''}`;
  }
  function pointList() {
    return pinned
      .map(
        (p, i) =>
          `<div class="point-row"><span>${xml(p.label || "P" + (i + 1))}: (${decimal(p.x)}; ${decimal(p.y)})</span><button data-remove-point="${i}" aria-label="Remover ponto ${i + 1}">×</button></div><div class="point-display-options" role="group" aria-label="Exibição do ponto ${xml(p.label || 'P'+(i+1))}"><label class="check"><input type="checkbox" data-point-index="${i}" data-point-option="axisValues" ${p.axisValues!==false?'checked':''}> Valores nos eixos</label><label class="check"><input type="checkbox" data-point-index="${i}" data-point-option="showCoordinates" ${(p.showCoordinates??!p.label)?'checked':''}> Coordenadas junto ao ponto</label></div>${pointPositions(p,i)}`,
      )
      .join("");
  }
  function compileRows() {
    const curves = [];
    rows.forEach((q, i) => {
      const error = $("#expression-error-" + i),
        input = $("#expression-" + i);
      error.textContent = "";
      input.removeAttribute("aria-invalid");
      if (!q.expression.trim()) return;
      try {
        const fn = expressionCurve(q, free ? {} : c);
        if (q.visible)
          curves.push({
            fn,
            sourceIndex: i + (free ? 0 : 1),
            formulaExpression:q.expression,
            formulaParameters:free?{}:{a:c.a,b:c.b,c:c.c,d:c.d},
            domainMin: q.min.trim() ? finiteInput(q.min) : -Infinity,
            domainMax: q.max.trim() ? finiteInput(q.max) : Infinity,
            color: q.color,
            strokeWidth: ((q.strokeWidth ?? 1) * 96) / 72,
            name: names[i + (free ? 0 : 1)],
            label: `${names[i + (free ? 0 : 1)]}(x) = ${q.expression}`,
            showEquation: q.showEquation,
          });
      } catch (e) {
        error.textContent = e.message;
        input.setAttribute("aria-invalid", "true");
      }
    });
    return curves;
  }
  function draw() {
    let curves = compileRows(),
      guides = [];
    if (free) {
      options = {
        ...f,
        width: cmToPixels(f.widthCm),
        height: cmToPixels(f.heightCm),
        curves,
        legend: true,
        professional: true,
        guides,
        xstep: f.xstep.trim() ? finiteInput(f.xstep) : undefined,
        ystep: f.ystep.trim() ? finiteInput(f.ystep) : undefined,
      };
      $("#graph-summary").textContent =
        `${decimal(f.widthCm)} × ${decimal(f.heightCm)} cm · Calibri · fundo transparente`;
    } else {
      const error = familyError(c);
      $("#family-error").textContent = error;
      $(".symbolic-formula").innerHTML = familyMathML(c);
      if (c.type === "trigonometrica")
        $("label[for=coef-b] span").textContent =
          c.trig === "tan" ? "Escala vertical" : "Amplitude";
      $("#natural-domain").textContent = "Domínio natural: " + naturalDomain(c);
      if (c.visible && !error) {
        curves.unshift({
          fn: (x) => familyValue(c, x),
          sourceIndex: 0,
          formulaExpression:familyFormula(c),
          domainMin: c.domain ? c.min : -Infinity,
          domainMax: c.domain ? c.max : Infinity,
          color: c.color,
          name: "f",
          label: "f(x) = " + familyFormula(c),
          breaks: familyBreaks(c, s.xmin, s.xmax),
        });
        if (c.type === "trigonometrica") {
          if (c.trig === "tan") {
            if (c.b && c.c)
              familyBreaks(c, s.xmin, s.xmax)
                .filter((x) => !c.domain || (x >= c.min && x <= c.max))
                .forEach((x) =>
                  guides.push({ axis: "x", value: x, color: c.color }),
                );
          } else {
            const b = trigBounds(c);
            if (b) {
              guides.push({
                axis: "y",
                value: b.max,
                color: c.color,
                label: "máx. " + decimal(b.max),
              });
              if (b.max !== b.min)
                guides.push({
                  axis: "y",
                  value: b.min,
                  color: c.color,
                  label: "mín. " + decimal(b.min),
                });
            }
          }
        }
      }
      options = {
        ...s,
        width: 1000,
        height: 490,
        xlabel: "x",
        ylabel: "y",
        curves,
        legend: false,
        radians: c.type === "trigonometrica",
        grid: true,
        guides,
        points: pinned,
      };
      let summary = "f(x) = " + familyFormula(c);
      const T = period(c);
      if (c.type === "trigonometrica")
        summary += T
          ? ` · T = ${c.trig === "tan" ? "π" : "2π"}/|c| = ${c.trig === "tan" ? "π" : "2π"}/|${decimal(c.c)}| ≈ ${decimal(T)} rad`
          : " · Sem período fundamental positivo";
      if (c.type === "trigonometrica" && c.trig !== "tan")
        summary += ` · Amplitude = |b| = ${decimal(Math.abs(c.b))}`;
      $("#graph-summary").innerHTML =
        c.type === "trigonometrica" ? trigSummaryMathML(c) : xml(summary);
    }
    if (experiments) options = experiments.decorate(options);
    if(desktopControls()){
      options.transparentLabels=true;
      options.curves=options.curves.map((curve,i)=>({...curve,dash:curve.dash??(['','9 5','3 4','12 4 3 4'][i%4])}));
      const stage=$(".graph-stage");if(!free&&stage.clientWidth>0)options.height=Math.round((options.width||1000)*Math.min(1.15,Math.max(.55,stage.clientHeight/stage.clientWidth)));
      history.record(s);
      if($("#function-undo")){$("#function-undo").disabled=!history.canUndo;$("#function-redo").disabled=!history.canRedo;}
    }
    drawGraph($("#function-graph"), options);
    $("#function-graph").setAttribute(
      "aria-label",
      `Gráfico com ${curves.length} funções. Janela x de ${decimal(options.xmin)} a ${decimal(options.xmax)}, y de ${decimal(options.ymin)} a ${decimal(options.ymax)}. Arraste para mover. Role o mouse ou use mais e menos para ajustar o zoom.`,
    );
    (!free ? [c] : []).concat(rows).forEach((q, i) => {
      const chip = document.querySelector(`[data-color="${i}"]`);
      chip.querySelector("i").style.background = q.color;
      chip.classList.toggle("muted", !q.visible);
      $("#chip-label-" + i).textContent = names[i] + "(x)";
      chip.title =
        !free && i === 0 ? familyFormula(c) : q.expression || "Escolher cor";
    });
  }
  function syncWindow() {
    for (const k of ["xmin", "xmax", "ymin", "ymax"])
      $("#window-" + k).value = decimal(windowState[k], 5);
  }
  function setWindow(v) {
    Object.assign(windowState, v);
    syncWindow();
    draw();
  }
  function resetWindow() {
    const next = free
      ? { xmin: -5, xmax: 5, ymin: -2, ymax: 8 }
      : c.type === "trigonometrica"
        ? { xmin: -2 * Math.PI, xmax: 2 * Math.PI, ymin: -3, ymax: 3 }
        : c.type === "logistica"
          ? { xmin: -8, xmax: 8, ymin: -1, ymax: 10 }
          : { xmin: -10, xmax: 10, ymin: -6, ymax: 6 };
    setWindow(next);
  }
  $("#apply-window").onclick = () => {
    try {
      const v = {};
      for (const k of ["xmin", "xmax", "ymin", "ymax"]) {
        v[k] = finiteInput($("#window-" + k).value);
        if (Math.abs(v[k]) > 10000)
          throw Error("Use valores entre −10.000 e 10.000.");
      }
      if (v.xmax - v.xmin < 1e-4 || v.ymax - v.ymin < 1e-4)
        throw Error(
          "Use mínimos menores que os máximos, com intervalo de pelo menos 0,0001.",
        );
      $("#window-error").textContent = "";
      setWindow(v);
    } catch (e) {
      $("#window-error").textContent = e.message;
    }
  };
  for (const k of ["xmin", "xmax", "ymin", "ymax"])
    $("#window-" + k).onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        $("#apply-window").click();
      }
    };
  if (!free)
    $("#clear-functions").onclick = () => {
      stopAll();
      s.comparisons = [makeExpression(2)];
      s.curves = [c];
      c.visible = true;
      render();
    };
  $("#graph-plus").onclick = () => setWindow(zoomWindow(windowState, 0.8));
  $("#graph-minus").onclick = () => setWindow(zoomWindow(windowState, 1.25));
  $("#graph-reset").onclick = resetWindow;
  const desktopActions=document.createElement('div');desktopActions.className='function-desktop-actions';desktopActions.innerHTML='<button id="function-undo" type="button">Desfazer</button><button id="function-redo" type="button">Refazer</button><button id="function-fit" type="button">Ajustar às curvas</button>';

  desktopActions.querySelector('#function-undo').onclick=()=>{const value=history.undo();if(value){state.functions=value;render();}};
  desktopActions.querySelector('#function-redo').onclick=()=>{const value=history.redo();if(value){state.functions=value;render();}};
  desktopActions.querySelector('#function-fit').onclick=()=>{try{setWindow(fitCurves(options));}catch(e){toast(e.message);}};
  desktopActions.querySelector('#function-undo').disabled=!history.canUndo;desktopActions.querySelector('#function-redo').disabled=!history.canRedo;

  rows.forEach((q, i) => {
    $("#expression-" + i).oninput = (e) => {
      q.expression = matchMedia("(min-width:901px) and (pointer:fine)").matches ? latexExpression(e.target.value) : e.target.value;
      draw();
    };
    $("#expression-" + i).onkeydown = (e) => {
      if (e.key !== "Enter") return;
      e.preventDefault();
      q.expression = matchMedia("(min-width:901px) and (pointer:fine)").matches ? latexExpression(e.target.value) : e.target.value;
      draw();
      if (!$("#expression-error-" + i).textContent && q.expression.trim())
        toast("Função aplicada ao gráfico.");
    };
    $("#visible-" + i).onchange = (e) => {
      q.visible = e.target.checked;
      draw();
    };
    if (free) {
      $("#stroke-" + i).oninput = (e) => {
        const v = e.target.valueAsNumber;
        if (Number.isFinite(v) && v >= 0.25 && v <= 6) {
          q.strokeWidth = v;
          e.target.setCustomValidity("");
          draw();
        } else e.target.setCustomValidity("Use de 0,25 a 6 pt.");
      };
      $("#equation-" + i).onchange = (e) => {
        q.showEquation = e.target.checked;
        draw();
      };
      for (const k of ["min", "max"])
        $("#" + k + "-" + i).oninput = (e) => {
          q[k] = e.target.value;
          draw();
        };
    }
  });
  document.querySelectorAll("[data-remove-expression]").forEach(
    (el) =>
      (el.onclick = () => {
        rows.splice(+el.dataset.removeExpression, 1);
        render();
      }),
  );
  $("#add-expression").onclick = () => {
    if (rows.length < 5)
      rows.push(makeExpression(rows.length + (free ? 0 : 2)));
    render();
  };
  document.querySelectorAll("[data-color]").forEach(
    (el) =>
      (el.onclick = () => {
        paletteTarget = +el.dataset.color;
        $("#color-palette").hidden = false;
        document
          .querySelectorAll("[data-color]")
          .forEach((b) => b.setAttribute("aria-expanded", String(b === el)));
      }),
  );
  const closePalette = () => {
    $("#color-palette").hidden = true;
    document
      .querySelectorAll("[data-color]")
      .forEach((b) => b.setAttribute("aria-expanded", "false"));
  };
  $("#close-palette").onclick = closePalette;
  document.querySelectorAll("[data-palette-color]").forEach(
    (el) =>
      (el.onclick = () => {
        const list = (!free ? [c] : []).concat(rows);
        if (paletteTarget !== null)
          list[paletteTarget].color = el.dataset.paletteColor;
        draw();
        closePalette();
      }),
  );
  $("#color-palette").onkeydown = (e) => {
    if (e.key === "Escape") closePalette();
  };
  function changeFamily(type) {
    s.curves = [makeCurve(type)];
    if (type === "trigonometrica")
      Object.assign(s, {
        xmin: -2 * Math.PI,
        xmax: 2 * Math.PI,
        ymin: -3,
        ymax: 3,
      });
    else if (type === "logistica")
      Object.assign(s, { xmin: -8, xmax: 8, ymin: -1, ymax: 10 });
    render();
  }
  if (free) {
    for (const k of ["x", "y"]) {
      const el = $("#" + k + "-step");
      const update = () => {
        try {
          const value = el.value.trim();
          if (value) {
            const n = finiteInput(value);
            if (n <= 0) throw Error("O passo deve ser positivo.");
            if ((f[k + "max"] - f[k + "min"]) / n > 200)
              throw Error(
                "Use um passo maior: no máximo 200 intervalos por eixo.",
              );
          }
          f[k + "step"] = value;
          $("#step-error").textContent = "";
          el.removeAttribute("aria-invalid");
          draw();
        } catch (e) {
          $("#step-error").textContent = e.message;
          el.setAttribute("aria-invalid", "true");
        }
      };
      el.onchange = update;
      el.onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          update();
        }
      };
    }
    for (const k of ["xlabel", "ylabel"])
      $("#" + k).oninput = (e) => {
        f[k] = e.target.value;
        draw();
      };
    $("#tick-mode").onchange = (e) => {
      f.tickMode = e.target.value;
      draw();
    };
    $("#show-origin").onchange = (e) => {
      f.showOrigin = e.target.checked;
      draw();
    };
    for (const k of ["radians", "grid"])
      $("#" + k).onchange = (e) => {
        f[k] = e.target.checked;
        draw();
      };
    $("#axes-bold").onchange = (e) => {
      f.axesBold = e.target.checked;
      draw();
    };
    $("#apply-size").onclick = () => {
      const w = +$("#width-cm").value,
        h = +$("#height-cm").value;
      if (
        !Number.isFinite(w) ||
        !Number.isFinite(h) ||
        w < 6 ||
        w > 30 ||
        h < 4 ||
        h > 25
      ) {
        $("#size-error").textContent = "Largura: 6–30 cm. Altura: 4–25 cm.";
        return;
      }
      Object.assign(f, { widthCm: w, heightCm: h });
      $("#size-error").textContent = "";
      draw();
    };
    for (const id of ["width-cm", "height-cm"])
      $("#" + id).onkeydown = (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          $("#apply-size").click();
        }
      };
    $("#lab-controls").addEventListener("keydown", e => {
      if(e.key!=="Enter"||e.isComposing||e.defaultPrevented||!matchMedia("(min-width:901px) and (pointer:fine)").matches)return;
      const el=e.target;if(el.tagName!=="INPUT"||["checkbox","range"].includes(el.type))return;
      e.preventDefault();if(!el.checkValidity()){el.reportValidity();return;}
      if(["point-x","point-y","point-label"].includes(el.id)){$("#add-point").click();return;}
      el.dispatchEvent(new Event("input",{bubbles:true}));el.dispatchEvent(new Event("change",{bubbles:true}));
    });
    $("#add-point").onclick = () => {
      try {
        if (f.points.length >= 12) return;
        f.points.push({
          x: finiteInput($("#point-x").value),
          y: finiteInput($("#point-y").value),
          label: $("#point-label").value,
          project: $("#point-project").checked,
          axisValues: $("#point-axis-values").checked,
          showCoordinates: $("#point-coordinates").checked,
        });
        $("#point-error").textContent = "";
        refreshPoints();
        draw();
      } catch (e) {
        $("#point-error").textContent = e.message;
      }
    };
  } else {
    $("#family").onchange = (e) => changeFamily(e.target.value);
    if ($("#trig"))
      $("#trig").onchange = (e) => {
        c.trig = e.target.value;
        draw();
      };
    $("#main-visible").onchange = (e) => {
      c.visible = e.target.checked;
      draw();
    };
    $("#limit-domain").onchange = (e) => {
      c.domain = e.target.checked;
      $("#main-domain-fields").hidden = !c.domain;
      draw();
    };
    for (const k of ["min", "max"])
      $("#domain-" + k).oninput = (e) => {
        if (Number.isFinite(e.target.valueAsNumber)) {
          c[k] = e.target.valueAsNumber;
          draw();
        }
      };
    for (const [k, , min, max] of PARAMS[c.type]) {
      const update = (v, write = true) => {
        c[k] = v;
        $("#coef-" + k).min = Math.min(min, v);
        $("#coef-" + k).max = Math.max(max, v);
        $("#coef-" + k).value = v;
        if (write) $("#value-" + k).value = Number(v.toFixed(4));
        draw();
      };
      $("#coef-" + k).oninput = (e) => {
        stop(k);
        update(+e.target.value);
      };
      const coefficientInput=$("#value-" + k);
      const fractionEntry=()=>["afim","quadratica"].includes(c.type)&&matchMedia("(min-width:901px) and (pointer:fine)").matches;
      if(fractionEntry()){coefficientInput.type="text";coefficientInput.removeAttribute("step");coefficientInput.maxLength=240;coefficientInput.title="Use decimal, 1/2 ou \\frac{1}{2}. Confirme com Enter.";}
      const applyCoefficient=(el,confirm=false)=>{
        let v;
        try{v=fractionEntry()?finiteInput(latexExpression(el.value)):el.valueAsNumber;}catch(error){el.setCustomValidity(error.message);if(confirm)el.reportValidity();return;}
        if(Number.isFinite(v)&&Math.abs(v)<=1000){stop(k);el.setCustomValidity("");if(fractionEntry())$("#coef-"+k).step="any";update(v,false);}
        else{el.setCustomValidity("Use um valor entre −1.000 e 1.000, como 1/2.");if(confirm)el.reportValidity();}
      };
      coefficientInput.onkeydown=e=>{if(e.key==="Enter"&&!e.isComposing&&fractionEntry()){e.preventDefault();applyCoefficient(e.target,true);}};
      coefficientInput.oninput = (e) => {
        applyCoefficient(e.target);
      };
      $("#play-" + k).onclick = () => {
        if (playing.has(k)) stop(k);
        else {
          c[k] = Math.max(min, Math.min(max, c[k]));
          playing.set(k, { min, max, direction: c[k] >= max ? -1 : 1 });
          $("#play-" + k).textContent = "Ⅱ";
          $("#play-" + k).setAttribute("aria-pressed", "true");
          $("#play-" + k).setAttribute("aria-label", "Pausar coeficiente " + k);
          if (!raf) {
            previous = 0;
            raf = requestAnimationFrame(animate);
          }
        }
      };
    }
    $("#stop-animation").onclick = stopAll;
  }
  function stop(k) {
    playing.delete(k);
    const b = $("#play-" + k);
    if (b) {
      b.textContent = "▶";
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", "Animar coeficiente " + k);
    }
    if (!playing.size) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  }
  function stopAll() {
    for (const k of [...playing.keys()]) stop(k);
  }
  function animate(t) {
    raf = 0;
    if (!playing.size) return;
    if (!previous) previous = t;
    const dt = Math.min((t - previous) / 1000, 0.1);
    if (t - previous >= 50) {
      previous = t;
      for (const [k, p] of playing) {
        let v = c[k] + (p.direction * (p.max - p.min) * dt) / 9;
        if (v > p.max) {
          v = p.max;
          p.direction = -1;
        }
        if (v < p.min) {
          v = p.min;
          p.direction = 1;
        }
        c[k] = v;
        $("#coef-" + k).value = v;
        $("#value-" + k).value = Number(v.toFixed(3));
      }
      draw();
    }
    raf = requestAnimationFrame(animate);
  }
  const visibility = () => {
    if (document.hidden) stopAll();
  };
  document.addEventListener("visibilitychange", visibility);
  experiments = mountExplorations({svg: $("#function-graph"), redraw: draw, free, settings: s.exploration, onSettings: value => {s.exploration=value;}});
  ($(".function-view-actions")||$(".plot-toolbar")).prepend(desktopActions);
  draw();
  attachTrace($("#function-graph"), () => options);
  const removeZoom = attachGraphZoom(
    $("#function-graph"),
    () => options,
    setWindow,
  );
  const removePan = attachGraphPan(
    $("#function-graph"),
    () => options,
    setWindow,
  );
  $("#function-graph").onkeydown = (e) => {
    if (["+", "=", "-", "0"].includes(e.key)) {
      e.preventDefault();
      if (e.key === "0") resetWindow();
      else setWindow(zoomWindow(windowState, e.key === "-" ? 1.25 : 0.8));
    }
  };
  for (const format of ["svg", "png"])
    $("#export-" + format).onclick = async () => {
      try {
        await downloadGraph(
          free ? options : { ...options, legend: true },
          format,
        );
        toast("Figura exportada com fundo transparente.");
      } catch (e) {
        toast(e.message);
      }
    };
  const removeExpanded = bindExpandedView($(".stage-column"), $("#expand-stage"));
  const removeAR = bindFunctionsAR({ getOptions: () => options, state: s, beforeOpen: stopAll });
  refreshPoints();
  $("#find-special").onclick = () => {
    const found = findSpecialPoints(
      options.curves,
      options,
      $("#special-kind").value,
    );
    $("#special-results").innerHTML = found.length
      ? found
          .slice(0, 30)
          .map(
            (p, i) =>
              `<button class="special-result" data-pin-special="${i}">＋ Fixar ${xml(p.kind)} ${xml(p.description)} · (${decimal(p.x)}; ${decimal(p.y)})</button>`,
          )
          .join("")
      : "<p class=small>Nenhum ponto desse tipo encontrado na janela atual.</p>";
    document.querySelectorAll("[data-pin-special]").forEach(
      (el) =>
        (el.onclick = () => {
          if (pinned.length >= 12) {
            toast("Limite de 12 pontos fixados. Remova um para continuar.");
            return;
          }
          const p = found[+el.dataset.pinSpecial];
          if (
            pinned.some(
              (q) => Math.abs(q.x - p.x) < 1e-7 && Math.abs(q.y - p.y) < 1e-7,
            )
          ) {
            el.disabled = true;
            el.textContent = "Ponto já fixado";
            return;
          }
          const used = new Set(pinned.map((q) => q.label));
          const label =
            "ABCDEFGHIJKL".split("").find((l) => !used.has(l)) || "P";
          pinned.push({ x: p.x, y: p.y, label, project: true });
          el.disabled = true;
          el.textContent = `${label} fixado · (${decimal(p.x)}; ${decimal(p.y)})`;
          refreshPoints();
          draw();
        }),
    );
  };
  common();
  return () => {
    stopAll();
    removeZoom();
    removePan();
    experiments.cleanup();
    removeAR();
    removeExpanded();
    document.removeEventListener("visibilitychange", visibility);
  };
}
