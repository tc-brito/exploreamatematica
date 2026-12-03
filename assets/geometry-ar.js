import { appearance, SOLID_PALETTES } from './geometry-appearance.js';
import { arSolid, solidGLB } from './geometry-ar-model.js';
let viewerPromise;
function loadViewer() {
  if(customElements.get('model-viewer'))return Promise.resolve();
  if(!viewerPromise)viewerPromise=new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.type='module';script.src=new URL('./assets/vendor/model-viewer-4.2.0.min.js',document.baseURI).href;
    const timer=setTimeout(()=>{script.remove();viewerPromise=null;reject(Error('O visualizador demorou para carregar. Verifique a conexão e tente novamente.'));},30000);
    script.onload=()=>{clearTimeout(timer);if(customElements.get('model-viewer'))resolve();else{viewerPromise=null;reject(Error('Este navegador não conseguiu carregar o visualizador AR.'));}};
    script.onerror=()=>{clearTimeout(timer);script.remove();viewerPromise=null;reject(Error('Não foi possível carregar o visualizador AR. Tente novamente.'));};document.head.append(script);
  });
  return viewerPromise;
}
export function bindGeometryAR(ctx) {
  const toolbar=document.querySelector('.studio-toolbar>div')||document.querySelector('.geometry-stage .stage-tools');
  if(!toolbar)return()=>{};
  const button=document.createElement('button');button.type='button';button.className='geometry-ar-button';button.textContent='AR';button.title='Ver o sólido em realidade aumentada';button.setAttribute('aria-haspopup','dialog');toolbar.append(button);
  let dialog=null,blobURL=null,disposed=false,supportTimer=0,styleTimer=0,changed=false;
  const close=()=>{clearInterval(supportTimer);clearTimeout(styleTimer);supportTimer=0;if(dialog){const d=dialog;dialog=null;if(d.open)d.close();d.remove();}if(blobURL){URL.revokeObjectURL(blobURL);blobURL=null;}if(!disposed&&changed){changed=false;ctx.render();document.querySelector('.geometry-ar-button')?.focus({preventScroll:true});}else if(!disposed&&button.isConnected)button.focus({preventScroll:true});};
  button.onclick=async()=>{
    if(dialog)return;
    const geometry=JSON.parse(JSON.stringify(ctx.state.geometry));
    const d=document.createElement('dialog');dialog=d;d.className='geometry-ar-dialog';d.setAttribute('aria-labelledby','ar-title');
    d.innerHTML='<div class="ar-heading"><h2 id="ar-title">AR</h2><button type="button" class="ar-close" aria-label="Fechar AR">Fechar</button></div><p class="ar-status" role="status">Preparando o sólido atual…</p><div class="ar-preview"></div><p class="ar-scale-note">Escala inicial: 1 unidade = 5 cm. No ambiente, amplie ou reduza com dois dedos.</p><div class="ar-actions"><button type="button" class="ar-launch primary" disabled>AR</button><button type="button" class="ar-copy">Copiar link para celular</button></div>';
    document.body.append(d);d.showModal();d.querySelector('.ar-close').onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();close();});
    const style=appearance(geometry.studio||geometry);
    const controls=document.createElement('div');controls.className='ar-style-controls';controls.innerHTML=`<label>Cores<select class="ar-palette">${Object.entries(SOLID_PALETTES).map(([v,label])=>`<option value="${v}" ${style.palette===v?'selected':''}>${label}</option>`).join('')}</select></label><label class="ar-custom" ${style.palette==='custom'?'':'hidden'}>Cor personalizada<input type="color" class="ar-color" value="${style.color}"></label><label class="ar-transparency-field">Transparência <output>${style.transparency}%</output><input type="range" class="ar-transparency" min="0" max="85" step="5" value="${style.transparency}"></label><label class="ar-edges-field"><input type="checkbox" class="ar-edges" ${style.edges?'checked':''}> Arestas e contornos</label>`;controls.querySelectorAll('input,select').forEach(el=>el.disabled=true);d.querySelector('.ar-preview').after(controls);
    const status=d.querySelector('.ar-status'),preview=d.querySelector('.ar-preview'),launch=d.querySelector('.ar-launch');
    d.querySelector('.ar-copy').onclick=async()=>{
      const url=new URL(location.href);url.hash='geometria?s='+encodeURIComponent(JSON.stringify(geometry));
      try{await navigator.clipboard.writeText(url.href);status.textContent='Link copiado. Abra no celular e toque em AR.';}catch{let input=d.querySelector('.ar-link');if(!input){input=document.createElement('input');input.className='ar-link';input.readOnly=true;input.setAttribute('aria-label','Link para abrir no celular');d.append(input);}input.value=url.href;input.focus();input.select();status.textContent='Copie o link abaixo e abra no celular.';}
    };
    try{
      const solid=arSolid(geometry),bytes=solidGLB(solid);d.querySelector('#ar-title').textContent='AR · '+solid.name;
      await loadViewer();if(disposed||dialog!==d)return;
      blobURL=URL.createObjectURL(new Blob([bytes],{type:'model/gltf-binary'}));
      const viewer=document.createElement('model-viewer');viewer.setAttribute('ar','');
      // Scene Viewer cannot fetch a local Blob URL. WebXR preserves dynamic dimensions on Android;
      // Quick Look generates USDZ locally on iPhone/iPad.
      viewer.setAttribute('ar-modes','webxr quick-look');viewer.setAttribute('camera-orbit','35deg 65deg auto');viewer.setAttribute('camera-controls','');viewer.setAttribute('shadow-intensity','.7');viewer.setAttribute('ar-placement','floor');viewer.setAttribute('alt',solid.name+' com as dimensões atuais');viewer.setAttribute('loading','eager');
      const hidden=document.createElement('span');hidden.slot='ar-button';viewer.append(hidden);
      viewer.addEventListener('load',()=>{
        if(dialog!==d)return;
        let attempts=0;clearInterval(supportTimer);supportTimer=setInterval(()=>{if(dialog!==d||++attempts>30){clearInterval(supportTimer);return;}if(viewer.canActivateAR){launch.disabled=false;status.textContent='Toque em AR e aponte para uma mesa ou para o chão. Permita o acesso à câmera quando solicitado.';clearInterval(supportTimer);}},100);
        launch.disabled=!viewer.canActivateAR;
        status.textContent=viewer.canActivateAR?'Toque em AR e aponte para uma mesa ou para o chão. Permita o acesso à câmera quando solicitado.':'AR indisponível neste navegador. Abra o link no Safari do iPhone/iPad ou no Chrome de um Android compatível com ARCore. Você pode explorar o sólido nesta prévia.';
      });
      viewer.addEventListener('error',()=>{launch.disabled=true;status.textContent='Não foi possível mostrar o sólido. Feche e toque em AR para tentar novamente.';});
      viewer.addEventListener('ar-status',e=>{
        if(e.detail.status==='failed'){status.textContent='Não foi possível iniciar AR. Confira a permissão da câmera e use um celular compatível.';launch.disabled=!viewer.canActivateAR;}
        else if(e.detail.status==='session-started')status.textContent='Mova o celular devagar para reconhecer uma superfície.';
        else if(e.detail.status==='object-placed')status.textContent='Sólido posicionado. Caminhe ao redor para observar suas faces.';
        else if(e.detail.status==='not-presenting'&&viewer.loaded){launch.disabled=!viewer.canActivateAR;}
      });
      launch.onclick=()=>{if(!viewer.canActivateAR)return;viewer.activateAR().catch(()=>{status.textContent='AR não iniciou. Verifique as permissões e tente novamente.';});};
      preview.append(viewer);viewer.src=blobURL;
      controls.querySelectorAll('input,select').forEach(el=>el.disabled=false);
      const apply=()=>{if(dialog!==d)return;changed=true;const saved={palette:style.palette,solidColor:style.color,transparency:style.transparency,outlineEdges:style.edges};Object.assign(geometry.studio ||= {},saved);Object.assign(ctx.state.geometry.studio ||= {},saved);launch.disabled=true;const next=URL.createObjectURL(new Blob([solidGLB({...solid,appearance:style})],{type:'model/gltf-binary'}));const previous=blobURL;blobURL=next;viewer.src=next;if(previous)URL.revokeObjectURL(previous);};
      controls.querySelector('.ar-palette').onchange=e=>{style.palette=e.target.value;controls.querySelector('.ar-custom').hidden=style.palette!=='custom';apply();};
      controls.querySelector('.ar-color').oninput=e=>{style.color=e.target.value;clearTimeout(styleTimer);styleTimer=setTimeout(apply,120);};
      controls.querySelector('.ar-transparency').oninput=e=>{style.transparency=+e.target.value;controls.querySelector('output').textContent=style.transparency+'%';clearTimeout(styleTimer);styleTimer=setTimeout(apply,120);};
      controls.querySelector('.ar-edges').onchange=e=>{style.edges=e.target.checked;apply();};
      if(solid.components)d.querySelector('.ar-scale-note').prepend('Conjunto completo: sólido inscrito e circunscrito. O externo aparece transparente para revelar o interno. ');
      if(solid.roundSphere)d.querySelector('.ar-scale-note').prepend('Na esfera, os contornos são linhas de referência; ela não possui arestas. ');

    }catch(error){if(dialog===d)status.textContent=error.message;}
  };
  return()=>{disposed=true;close();button.remove();};
}
