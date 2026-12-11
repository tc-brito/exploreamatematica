import { loadViewer } from './geometry-ar.js';
import { graphGLB } from './functions-ar-model.js';

export function bindFunctionsAR({ getOptions, state, beforeOpen }) {
  const button=document.querySelector('#functions-ar');
  let dialog=null,blobURL=null,disposed=false,supportTimer=0;
  function close() {
    clearInterval(supportTimer);
    if(dialog){const d=dialog;dialog=null;if(d.open)d.close();d.remove();}
    if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null;}
    if(!disposed&&button.isConnected)button.focus({preventScroll:true});
  }
  button.onclick=async()=>{
    if(dialog)return;
    beforeOpen?.();
    const options=getOptions(),snapshot=JSON.stringify(state);
    const d=document.createElement('dialog');dialog=d;d.className='geometry-ar-dialog functions-ar-dialog';d.setAttribute('aria-labelledby','functions-ar-title');
    d.innerHTML='<div class="ar-heading"><h2 id="functions-ar-title">AR · Funções</h2><button type="button" class="ar-close" aria-label="Fechar AR">Fechar</button></div><p class="ar-status" role="status">Preparando o gráfico atual…</p><div class="ar-preview"></div><div class="functions-ar-legend" aria-label="Funções no gráfico"></div><p class="ar-scale-note">O plano cartesiano fica em pé sobre a superfície, com as curvas e a janela atuais. Largura ou altura inicial: 80 cm. Amplie ou reduza com dois dedos.</p><div class="ar-actions"><button type="button" class="ar-launch primary" disabled>AR</button><button type="button" class="ar-copy">Copiar link para celular</button></div>';
    // A modal must be inside the expanded element to appear in native fullscreen.
    document.querySelector('.function-lab .stage-column').append(d);d.showModal();
    d.querySelector('.ar-close').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close();});
    const status=d.querySelector('.ar-status'),launch=d.querySelector('.ar-launch');
    const legend=d.querySelector('.functions-ar-legend');
    for(const curve of options.curves){const item=document.createElement('span'),dot=document.createElement('i');dot.style.setProperty('--curve-color',curve.color);item.append(dot,document.createTextNode(curve.label));legend.append(item);}
    d.querySelector('.ar-copy').onclick=async()=>{
      const url=new URL(location.href);url.hash='funcoes?s='+encodeURIComponent(snapshot);
      try{await navigator.clipboard.writeText(url.href);status.textContent='Link copiado. Abra no celular e toque em AR.';}
      catch{let input=d.querySelector('.ar-link');if(!input){input=document.createElement('input');input.className='ar-link';input.readOnly=true;input.setAttribute('aria-label','Link para abrir no celular');d.append(input);}input.value=url.href;input.focus();input.select();status.textContent='Copie o link abaixo e abra no celular.';}
    };
    try {
      const bytes=graphGLB(options);
      await loadViewer();if(disposed||dialog!==d)return;
      blobURL=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));
      const viewer=document.createElement('model-viewer');
      for(const [key,value] of Object.entries({ar:'','ar-modes':'webxr quick-look','camera-controls':'','camera-orbit':'0deg 80deg auto','shadow-intensity':'.3','ar-placement':'floor',alt:'Gráfico das funções atuais no plano cartesiano',loading:'eager'}))viewer.setAttribute(key,value);
      const hidden=document.createElement('span');hidden.slot='ar-button';viewer.append(hidden);
      const support=()=>{
        if(dialog!==d)return;
        launch.disabled=!viewer.canActivateAR;
        status.textContent=viewer.canActivateAR?'Toque em AR e aponte para uma mesa ou para o chão. Permita o acesso à câmera quando solicitado.':'AR indisponível neste navegador. Abra o link no Safari do iPhone/iPad ou no Chrome de um Android compatível com ARCore. Você pode girar o gráfico nesta prévia.';
      };
      viewer.addEventListener('load',()=>{support();let attempts=0;supportTimer=setInterval(()=>{if(dialog!==d||++attempts>30){clearInterval(supportTimer);return;}if(viewer.canActivateAR){support();clearInterval(supportTimer);}},100);});
      viewer.addEventListener('error',()=>{launch.disabled=true;status.textContent='Não foi possível mostrar o gráfico. Feche e toque em AR para tentar novamente.';});
      viewer.addEventListener('ar-status',e=>{
        if(e.detail.status==='failed')status.textContent='Não foi possível iniciar AR. Confira a permissão da câmera e use um celular compatível.';
        else if(e.detail.status==='session-started')status.textContent='Mova o celular devagar para reconhecer uma superfície.';
        else if(e.detail.status==='object-placed')status.textContent='Gráfico posicionado. Caminhe ao redor para observar as curvas.';
        else if(e.detail.status==='not-presenting')support();
      });
      launch.onclick=()=>{if(viewer.canActivateAR)viewer.activateAR().catch(()=>{status.textContent='AR não iniciou. Verifique as permissões e tente novamente.';});};
      d.querySelector('.ar-preview').append(viewer);viewer.src=blobURL;
    }catch(error){if(dialog===d)status.textContent=error.message;}
  };
  return()=>{disposed=true;close();button.onclick=null;};
}
