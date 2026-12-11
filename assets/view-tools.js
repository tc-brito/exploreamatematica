export const expandIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/></svg>`;
const collapseIcon = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h5V4m11 5h-5V4M4 15h5v5m11-5h-5v5"/></svg>`;
export const expandButton = () =>
  `<button id="expand-stage" title="Expandir visualização" aria-label="Expandir visualização" aria-pressed="false">${expandIcon}</button>`;
export function bindExpandedView(target, button, options = {}) {
  let active = !!options.initialExpanded,
    previous = null;
  if(active){target.classList.add('expanded-visual');document.body.classList.add('visual-expanded');button.innerHTML=collapseIcon;button.title='Recolher visualização (Esc)';button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed','true');}
  const finish = () => {
    active = false;
    target.classList.remove("expanded-visual");
    document.body.classList.remove("visual-expanded");
    button.innerHTML = expandIcon;
    button.title = "Expandir visualização";
    button.setAttribute("aria-label", button.title);
    button.setAttribute("aria-pressed", "false");
    if (previous?.isConnected) previous.focus({ preventScroll: true });
  };
  const close = async () => {
    if (document.fullscreenElement === target)
      await document.exitFullscreen().catch(() => {});
    finish();
  };
  button.onclick = async () => {
    if (active) {
      await close();
      return;
    }
    previous = document.activeElement;
    active = true;
    target.classList.add("expanded-visual");
    document.body.classList.add("visual-expanded");
    button.innerHTML = collapseIcon;
    button.title = "Recolher visualização (Esc)";
    button.setAttribute("aria-label", button.title);
    button.setAttribute("aria-pressed", "true");
    button.focus({ preventScroll: true });
    // A fixed viewport remains available when the browser has no Fullscreen API.
    try {
      if (
        target.requestFullscreen &&
        window.matchMedia("(min-width: 700px)").matches
      )
        await target.requestFullscreen();
    } catch {}
  };
  const changed = () => {
    if (active && !document.fullscreenElement) finish();
  };
  const key = (e) => {
    if (!active || target.querySelector("dialog[open]")) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopImmediatePropagation();
      if(options.onEscape?.())return;
      close();
    }
    if (e.key === "Tab") {
      const items = [
        ...target.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),summary,[tabindex="0"]'),
      ].filter((el) => el.getClientRects().length);
      const first = items[0],
        last = items.at(-1);
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    }
  };
  document.addEventListener("fullscreenchange", changed);
  document.addEventListener("keydown", key, true);
  return () => {
    document.removeEventListener("fullscreenchange", changed);
    document.removeEventListener("keydown", key, true);
    if (active && !options.preserveOnCleanup?.()) close();
  };
}
export function initContrast() {
  const button = document.querySelector("#contrast-toggle");
  const set = (enabled) => {
    document.documentElement.classList.toggle("high-contrast", enabled);
    button.setAttribute("aria-pressed", String(enabled));
    button.title = enabled
      ? "Desativar tema escuro Bloomberg"
      : "Ativar tema escuro Bloomberg";
    button.setAttribute("aria-label", button.title);
    try {
      localStorage.setItem("explore-high-contrast", String(enabled));
    } catch {}
  };
  let saved = false;
  try {
    saved = localStorage.getItem("explore-high-contrast") === "true";
  } catch {}
  set(saved);
  button.onclick = () =>
    set(!document.documentElement.classList.contains("high-contrast"));
}
export async function downloadSolidPNG(svg, filename) {
  const copy = svg.cloneNode(true);
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", "2400");
  copy.setAttribute("height", "1500");
  const url = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(copy)], {
      type: "image/svg+xml;charset=utf-8",
    }),
  );
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(Error("Não foi possível exportar a figura."));
      img.src = url;
    });
    const canvas = document.createElement("canvas");
    canvas.width = 2400;
    canvas.height = 1500;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!blob) throw Error("Não foi possível gerar o PNG.");
    const out = URL.createObjectURL(blob),
      link = document.createElement("a");
    link.href = out;
    link.download = filename + ".png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(out), 10000);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Desktop-only icons preserve existing labels, handlers and mobile button content.
export function initDesktopViewportTools(){
 const media=matchMedia('(min-width: 901px) and (pointer: fine)'),original=new Map();
 const paths={minus:'M5 12h14',plus:'M5 12h14M12 5v14',reset:'M4 5v6h6M4 11a8 8 0 1 1 1 7'};
 const update=()=>{
  for(const [button,html]of original)if(!button.isConnected)original.delete(button);else if(!media.matches){button.innerHTML=html;original.delete(button);}
  const reset=document.querySelector('#graph-reset'),plus=document.querySelector('#graph-plus'),expand=document.querySelector('.function-lab #expand-stage');
  if(!media.matches){document.querySelector('#desktop-camera-reset')?.remove();if(reset&&plus&&reset.nextElementSibling!==plus)plus.before(reset);return;}
  if(reset&&expand&&reset.nextElementSibling!==expand)expand.before(reset);
  const geometryTools=document.querySelector('.geometry-workbench .studio-toolbar>div');
  if(geometryTools&&!geometryTools.querySelector('#desktop-camera-reset')){
    const button=document.createElement('button');button.id='desktop-camera-reset';button.title='Restaurar visualização';button.setAttribute('aria-label',button.title);button.textContent='Restaurar';button.onclick=()=>document.querySelector('#restore-view')?.click();geometryTools.querySelector('#expand-stage')?.before(button);
  }
  for(const button of document.querySelectorAll('.studio-toolbar button')){
   const kind=/zoom-out|graph-minus/.test(button.id)?'minus':/zoom-in|graph-plus/.test(button.id)?'plus':['graph-reset','desktop-camera-reset'].includes(button.id)?'reset':null;
   if(!kind||original.has(button))continue;original.set(button,button.innerHTML);
   button.innerHTML=`<svg class="viewport-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[kind]}"/></svg>`;
  }
 };
 media.addEventListener('change',update);new MutationObserver(update).observe(document.querySelector('#main'),{childList:true,subtree:true});update();
}
