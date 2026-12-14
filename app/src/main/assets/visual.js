const colecao = [...videosRyota,...aulas];
/* Mapa didático original, esquemático: não representa um ideal corporal. */
const regioesVisuais = [
 ['Peito','front',[[80,67,17,11],[120,67,17,11]]],
 ['Ombros','front',[[57,63,9,13],[143,63,9,13]]],
 ['Bíceps','front',[[48,92,7,15],[152,92,7,15]]],
 ['Antebraços','front',[[39,122,6,17],[161,122,6,17]]],
 ['Abdômen','front',[[100,98,13,22]]],
 ['Oblíquos','front',[[79,103,7,17],[121,103,7,17]]],
 ['Quadríceps','front',[[84,156,11,26],[116,156,11,26]]],
 ['Adutores','front',[[96,155,5,18],[104,155,5,18]]],
 ['Tibial anterior','front',[[84,204,6,17],[116,204,6,17]]],
 ['Trapézio','back',[[100,70,20,16]]],
 ['Ombros posteriores','back',[[57,63,9,13],[143,63,9,13]]],
 ['Tríceps','back',[[48,92,7,15],[152,92,7,15]]],
 ['Costas','back',[[80,92,12,21],[120,92,12,21]]],
 ['Lombar','back',[[100,115,11,11]]],
 ['Glúteos','back',[[84,131,13,12],[116,131,13,12]]],
 ['Abdutores','back',[[72,129,7,10],[128,129,7,10]]],
 ['Posteriores de coxa','back',[[84,160,10,25],[116,160,10,25]]],
 ['Panturrilhas','back',[[84,207,8,18],[116,207,8,18]]]
];
let visualSide='front',visualGroup='Peito',videoFilter='',videoSearch='';
function bodyMap(){
 const shapes=regioesVisuais.filter(x=>x[1]===visualSide).map(([n,_,ellipses])=>ellipses.map(([cx,cy,rx,ry])=>'<ellipse class="map-zone'+(n===visualGroup?' selected':'')+'" cx="'+cx+'" cy="'+cy+'" rx="'+rx+'" ry="'+ry+'" />').join('')).join('');
 return '<svg class="anatomy-map" viewBox="0 0 200 248" role="img" aria-label="Mapa anatômico esquemático, '+(visualSide==='front'?'vista anterior':'vista posterior')+'"><g class="map-base"><circle cx="100" cy="25" r="18"/><path d="M89 43 L89 48 64 52 Q51 53 47 68 L34 116 26 143 37 147 48 120 63 86 69 121 72 140 69 184 73 229 67 238 90 238 95 187 100 151 105 187 110 238 133 238 127 229 131 184 128 140 131 121 137 86 152 120 163 147 174 143 166 116 153 68 Q149 53 136 52 L111 48 111 43 Z"/></g>'+shapes+'</svg>';
}
function visualAtlas(){
 return heading('Atlas visual','Localize as regiões musculares e consulte os movimentos relacionados.')+
 '<article class="panel visual-panel"><div class="segments"><button data-side="front" aria-pressed="'+(visualSide==='front')+'">Anterior</button><button data-side="back" aria-pressed="'+(visualSide==='back')+'">Posterior</button></div>'+bodyMap()+
 '<div class="region-grid">'+regioesVisuais.filter(x=>x[1]===visualSide).map(([n])=>'<button data-region="'+esc(n)+'" aria-pressed="'+(visualGroup===n)+'">'+esc(n)+'</button>').join('')+'</div></article>'+
 '<article class="panel"><div class="eyebrow">Região selecionada</div><h2>'+esc(visualGroup)+'</h2><p>'+esc(atlas[visualGroup]||'Consulte a biblioteca para mais informações.')+'</p><p>Ilustração esquemática; não indica isolamento ou necessidade de exercitar cada região separadamente.</p><button class="primary" data-atlas-catalog="'+esc(visualGroup)+'">Consultar exercícios</button></article>'+link('Vídeos','Videoteca offline','book');
}
function videoLibrary(){
 return heading('Videoteca offline','Demonstrações em aparelhos de academia, com créditos e controles de reprodução.')+
 '<article class="panel"><h2>Acervo multimídia</h2><p>'+colecao.length+' clipes integrados · '+(colecao.reduce((sum,v)=>sum+v.bytes,0)/1000000).toFixed(1)+' MB de vídeos.</p><p>Organize também até 2 GB de arquivos de vídeo próprios, selecionados no aparelho. Os arquivos permanecem no local de origem; a reprodução usa um player do Android.</p><button class="secondary" data-act="personalVideos">Meus vídeos · até 2 GB</button></article><article class="panel"><p>Consulte os vídeos com seu instrutor. Eles são demonstrações gerais, não uma prescrição individual. Os clipes da biblioteca atual não têm áudio.</p><label>Pesquisar vídeo<input id="video-search" value="'+esc(videoSearch)+'" placeholder="Ex.: remada, perna, aparelho"></label><label>Grupo<select id="video-group"><option value="">Todos</option>'+['Push','Pull','Legs','Core'].map(g=>'<option'+(g===videoFilter?' selected':'')+'>'+g+'</option>').join('')+'</select></label></article><div id="video-results"></div>'+link('Atlas','Atlas visual','book');
}
function drawVideoLibrary(){
 const items=colecao.filter(v=>(!videoFilter||videoFilter===v.group)&&fold([v.name,v.group,v.description].join(' ')).includes(fold(videoSearch)));
 $('video-results').innerHTML='<small>'+items.length+' vídeos disponíveis</small>'+items.map(v=>'<article class="panel"><div class="eyebrow">'+esc(v.group)+'</div><h3>'+esc(v.name)+'</h3><p>'+esc(v.description)+'</p><details><summary>Assistir demonstração</summary><video class="exercise-video" controls playsinline preload="none" loop src="'+esc(v.file)+'" aria-label="'+esc(v.name)+'"></video><p><small>'+esc(v.author)+' · '+esc(v.license)+' · '+(v.bytes/1048576).toFixed(1)+' MB '+esc(v.source||'')+'</small></p><button type="button" class="textbutton" data-slow="1" aria-pressed="false">0,5× Lento</button></details></article>').join('')+(items.length?'':'<p>Nenhum vídeo disponível para este filtro. A versão de desenvolvimento pode não conter os arquivos de mídia.</p>');
}
function gymMap(name) {
  const groups=info(name).grupos;
  const visuals=regioesVisuais.filter(([g])=>groups.includes(g));
  if(!visuals.length)return '';
  const maps=['front','back'].map(side=>{
    const muscle=visuals.filter(v=>v[1]===side);
    if(!muscle.length)return '';
    return '<svg viewBox="0 0 200 248" role="img" aria-label="'+(side==='front'?'Frente':'Costas')+'"><use href="#figure"></use>'+
      muscle.map(([g,_,ellipses])=>ellipses.map(([x,y,a,b])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" class="map-zone '+(g===groups[0]?'selected':'')+'"></ellipse>').join('')).join('')+'</svg>';
  }).join('');
  return '<div class="maps">'+maps+'<div><div class="eyebrow">Foco muscular</div><b>'+esc(groups[0])+'</b><small>'+esc(groups.slice(1).join(' · '))+'</small></div></div>';
}
function demonstration(name){
 const v=colecao.find(x=>x.name===name),m=info(name);
 const steps=tecnica[name]||[m.dica];
 return '<details class="guide"><summary>'+icon(v?'play':'book')+'Como fazer'+(v?' · Vídeo':'')+'</summary>'+
  (v?'<video class="exercise-video" loop controls playsinline preload="none" src="'+esc(v.file)+'" aria-label="Demonstração de '+esc(name)+'"></video><div class="row-title"><small>'+esc(v.author)+' · '+(v.file.startsWith('aulas/')?'Animação':'CC0')+'</small><button type="button" class="textbutton" data-slow="1" aria-pressed="false">0,5× Lento</button></div>':'')+
  gymMap(name)+'<ol>'+steps.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ol>'+
  (m.enfase?'<p class="hint">'+esc(m.enfase)+'</p>':'')+
  (!v?'<p class="hint">Sem vídeo específico no acervo. Peça uma demonstração ao instrutor.</p>':'')+'</details>';
}
document.addEventListener('toggle',e=>{
  const el=e.target;
  if(!el.matches('details'))return;
  const v=el.querySelector('video');
  if(v){if(!el.open)v.pause();else if(!v.readyState)v.preload='auto';}
},true);
document.addEventListener('play',e=>{
  if(e.target.tagName==='VIDEO')document.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause();});
},true);
document.addEventListener('click',e=>{
 const btn=e.target.closest('[data-slow]');if(!btn)return;
 const v=btn.closest('details').querySelector('video');
 const slow=v.playbackRate===1;
 v.defaultPlaybackRate=v.playbackRate=slow ? 0.5 : 1;
 btn.setAttribute('aria-pressed',slow);
 btn.textContent=slow?'1× Normal':'0,5× Lento';
});
