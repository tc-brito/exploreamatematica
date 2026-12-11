import { loadViewer } from './geometry-ar.js';
import { graphGLB, graphARPose } from './functions-ar-model.js';

export function bindFunctionsAR({ getOptions, state, beforeOpen }) {
  const button=document.querySelector('#functions-ar');
  const query=new URLSearchParams(location.hash.split('?')[1]||'');
  const pose=graphARPose({tilt:query.get('arTilt'),height:query.get('arHeight')});
  let dialog=null,blobURL=null,disposed=false,supportTimer=0,poseTimer=0;
  function close() {
    clearInterval(supportTimer);clearTimeout(poseTimer);
    if(dialog){const d=dialog;dialog=null;if(d.open)d.close();d.remove();}
    if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null;}
    if(!disposed&&button.isConnected)button.focus({preventScroll:true});
  }
  button.onclick=async()=>{
    if(dialog)return;
    beforeOpen?.();
    const options=getOptions(),snapshot=JSON.stringify(state);
    const d=document.createElement('dialog');dialog=d;d.className='geometry-ar-dialog functions-ar-dialog';d.setAttribute('aria-labelledby','functions-ar-title');
    d.innerHTML='<div class="ar-heading"><h2 id="functions-ar-title">AR · Funções</h2><button type="button" class="ar-close" aria-label="Fechar AR">Fechar</button></div><p class="ar-status" role="status">Preparando o gráfico atual…</p><fieldset class="ar-pose-controls" disabled><legend>Posição do gráfico</legend><div class="ar-pose-presets" role="group" aria-label="Orientação do gráfico"><button type="button" data-tilt="0">Paralelo ao chão</button><button type="button" data-tilt="90">Perpendicular ao chão</button></div><label for="ar-tilt">Inclinação <output id="ar-tilt-value"></output></label><input id="ar-tilt" type="range" min="0" max="90" step="5"><label for="ar-height">Altura acima da superfície <output id="ar-height-value"></output></label><input id="ar-height" type="range" min="0" max="200" step="5"></fieldset><div class="ar-preview"></div><div class="functions-ar-legend" aria-label="Funções no gráfico"></div><p class="ar-scale-note">Escolha a inclinação e a altura antes de abrir AR. Na câmera, arraste para mover sobre a superfície, gire com dois dedos e faça pinça para ampliar. No iPhone, volte a esta prévia para mudar a inclinação ou a altura. A pequena marca na superfície serve de referência para a altura.</p><div class="ar-actions"><button type="button" class="ar-launch primary" disabled>AR</button><button type="button" class="ar-copy">Copiar link para celular</button></div>';
    // A modal must be inside the expanded element to appear in native fullscreen.
    document.querySelector('.function-lab .stage-column').append(d);d.showModal();
    d.querySelector('.ar-close').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close();});
    const status=d.querySelector('.ar-status'),launch=d.querySelector('.ar-launch');
    const poseControls=d.querySelector('.ar-pose-controls'),tilt=d.querySelector('#ar-tilt'),height=d.querySelector('#ar-height');
    function showPose(){
      tilt.value=pose.tilt;height.value=Math.round(pose.height*100);
      d.querySelector('#ar-tilt-value').textContent=pose.tilt+'°';
      d.querySelector('#ar-height-value').textContent=Math.round(pose.height*100)+' cm';
      poseControls.querySelectorAll('[data-tilt]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.tilt===pose.tilt)));
    }
    showPose();
    const legend=d.querySelector('.functions-ar-legend');
    for(const curve of options.curves){const item=document.createElement('span'),dot=document.createElement('i');dot.style.setProperty('--curve-color',curve.color);item.append(dot,document.createTextNode(curve.label));legend.append(item);}
    d.querySelector('.ar-copy').onclick=async()=>{
      const url=new URL(location.href);url.hash='funcoes?s='+encodeURIComponent(snapshot)+'&arTilt='+pose.tilt+'&arHeight='+pose.height;
      try{await navigator.clipboard.writeText(url.href);status.textContent='Link copiado. Abra no celular e toque em AR.';}
      catch{let input=d.querySelector('.ar-link');if(!input){input=document.createElement('input');input.className='ar-link';input.readOnly=true;input.setAttribute('aria-label','Link para abrir no celular');d.append(input);}input.value=url.href;input.focus();input.select();status.textContent='Copie o link abaixo e abra no celular.';}
    };
    try {
      const bytes=graphGLB(options,pose);
      await loadViewer();if(disposed||dialog!==d)return;
      blobURL=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));
      const viewer=document.createElement('model-viewer');
      for(const [key,value] of Object.entries({ar:'','ar-modes':'webxr quick-look','camera-controls':'','camera-orbit':`0deg ${20+pose.tilt*2/3}deg auto`,'shadow-intensity':'.3','ar-placement':'floor',alt:'Gráfico das funções atuais no plano cartesiano',loading:'eager'}))viewer.setAttribute(key,value);
      const hidden=document.createElement('span');hidden.slot='ar-button';viewer.append(hidden);
      let rebuilding=false;
      const support=()=>{
        if(dialog!==d)return;
        launch.disabled=rebuilding||!viewer.canActivateAR;
        status.textContent=viewer.canActivateAR?'Toque em AR e reconheça uma mesa ou o chão. Depois, arraste o gráfico para posicioná-lo na superfície.':'AR indisponível neste navegador. Abra o link no Safari do iPhone/iPad ou no Chrome de um Android compatível com ARCore. Você pode girar o gráfico nesta prévia.';
      };
      viewer.addEventListener('load',()=>{if(poseTimer)return;viewer.updateFraming();viewer.cameraOrbit=`0deg ${20+pose.tilt*2/3}deg auto`;viewer.jumpCameraToGoal();rebuilding=false;support();clearInterval(supportTimer);let attempts=0;supportTimer=setInterval(()=>{if(dialog!==d||++attempts>30){clearInterval(supportTimer);return;}if(viewer.canActivateAR){support();clearInterval(supportTimer);}},100);});
      viewer.addEventListener('error',()=>{launch.disabled=true;status.textContent='Não foi possível mostrar o gráfico. Feche e toque em AR para tentar novamente.';});
      viewer.addEventListener('ar-status',e=>{
        if(e.detail.status==='failed')status.textContent='Não foi possível iniciar AR. Confira a permissão da câmera e use um celular compatível.';
        else if(e.detail.status==='session-started')status.textContent='Mova o celular devagar para reconhecer uma superfície.';
        else if(e.detail.status==='object-placed')status.textContent='Gráfico posicionado. Caminhe ao redor para observar as curvas.';
        else if(e.detail.status==='not-presenting')support();
      });
      launch.onclick=()=>{if(viewer.canActivateAR)viewer.activateAR().catch(()=>{status.textContent='AR não iniciou. Verifique as permissões e tente novamente.';});};
      const updatePose=()=>{
        clearTimeout(poseTimer);clearInterval(supportTimer);showPose();rebuilding=true;launch.disabled=true;
        status.textContent='Atualizando a posição do gráfico…';
        poseTimer=setTimeout(()=>{
          poseTimer=0;if(dialog!==d)return;
          try {
            const next=URL.createObjectURL(new Blob([graphGLB(options,pose)],{type:'model/gltf-binary'})),previous=blobURL;
            blobURL=next;viewer.setAttribute('camera-orbit',`0deg ${20+pose.tilt*2/3}deg auto`);viewer.src=next;
            if(previous)URL.revokeObjectURL(previous);
          }catch(error){rebuilding=false;status.textContent=error.message;}
        },120);
      };
      tilt.oninput=()=>{pose.tilt=+tilt.value;updatePose();};
      height.oninput=()=>{pose.height=+height.value/100;updatePose();};
      poseControls.querySelectorAll('[data-tilt]').forEach(b=>b.onclick=()=>{pose.tilt=+b.dataset.tilt;updatePose();});
      poseControls.disabled=false;
      d.querySelector('.ar-preview').append(viewer);viewer.src=blobURL;
    }catch(error){if(dialog===d)status.textContent=error.message;}
  };
  return()=>{disposed=true;close();button.onclick=null;};
}
