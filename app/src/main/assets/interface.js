const $ = id => document.getElementById(id);
const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[ch]);
const paths = {
  trend:'M3 3v18h18M6 15l5-6 4 3 6-8m-5 0h5v5',
  play:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM10 8l6 4-6 4z',
  water:'M12 2C8 8 5 11 5 15a7 7 0 0 0 14 0c0-4-3-7-7-13ZM9 15c0 1.6 1.2 3 3 3',
  swap:'M4 7h16l-4-4m4 14H4l4 4',
  home:'M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  train:'M2 10v4m3-8v12m3-10v8m0-4h8m0-4v8m3-10v12m3-8v4',
  food:'M5 3v6a3 3 0 0 0 6 0V3M8 3v18m11 0V3c-3 2-4 6-4 10h4',
  history:'M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5m4-1v5l3 2',
  settings:'M4 7h5m4 0h7M4 17h9m4 0h3M9 4v6m5 4v6',
  arrow:'M4 12h15m-6-6 6 6-6 6', up:'M6 18 18 6M6 6h12v12',
  book:'M3 5c4-1 7-1 9 1 2-2 5-2 9-1v14c-4-1-7-1-9 1-2-2-5-2-9-1zM12 6v14',
  check:'m5 12 4 4L19 6', clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2',
  routine:'M9 7h11M9 17h11M3 7l1 1 2-3M3 17l1 1 2-3', search:'M16 16l5 5m-3-11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  back:'m14 5-7 7 7 7', plus:'M12 4v16M4 12h16', close:'m6 6 12 12M18 6 6 18',
  leaf:'M3 20c3-7 6-8 13-13M5 17C0 7 12 3 21 3c0 10-5 17-14 14', edit:'m4 15 11-11 5 5L9 20l-6 1z',
  calendar:'M4 7h16v14H4zM4 10h16M8 3v5m8-5v5'
};
const icon = name => '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + paths[name] + '"/></svg>';
const tabs = {'Início':'home','Treino':'train','Nutrição':'food','Evolução':'trend','Histórico':'history'};
let page = 'Início', day = nextPlan(), foodDate = localDate(), mealType = 0, editMeal = -1;
let exerciseFavoritesOnly=false, recipeFavoritesOnly=false, recipeQuery='', guideQuery='';
let builderPlan=null, builderDay=0, builderSearch='', builderGroup='', foodFilter='', foodPreference='';
let search = '', group = '', toastHandle, previous = 'Início', lastDate = localDate();
function info(name) { return movimentos[name] || {grupos:['Personalizado'], dica:'Combine a execução e as séries com seu instrutor.', unidade:'rep.', porLado:false}; }
function dateLabel(key, options) {
  return dateOK(key) ? new Date(key+'T12:00:00').toLocaleDateString('pt-BR',options || {day:'2-digit',month:'short'}) : 'Data não informada';
}
function toast(message) {
  $('status').textContent = message;
  clearTimeout(toastHandle);
  toastHandle = setTimeout(() => { $('status').textContent = ''; },3200);
}
const button = (label, act, cls = 'secondary', glyph = '') => '<button type="button" class="'+cls+'" data-act="'+act+'">'+(glyph?icon(glyph):'')+label+'</button>';
const link = (target,label,glyph) => '<button class="linkrow" data-go="'+target+'"><span class="tileicon">'+icon(glyph)+'</span><span>'+label+'</span>'+icon('arrow')+'</button>';
const section = (title, extra = '') => '<div class="section-title"><h2>'+title+'</h2>'+extra+'</div>';
const heading = (title,sub = '') => '<div class="heading"><h1>'+title+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>';
function go(target) {
  if (page === target) return;
  if(editing&&page==='Histórico'){
    if(!confirm('Sair sem salvar a edição da sessão?'))return;
    editing=null;
  }
  if(page==='Nutrição'&&$('meal-note')){const m=currentMeal();mealDraft=m.note||m.groups.length||editMeal>=0?m:null;}
  previous = page; page = target;
  if(target==='Treino'&&day>=state.plan.length)day=nextPlan();
  if (target === 'Nutrição') { foodTab='Diário'; if(!mealDraft){foodDate=localDate();planDate=foodDate;editMeal=-1;} }
  if(target==='Montador'){ builderPlan=copy(state.plan); builderDay=0; builderSearch=''; builderGroup=''; }
  render(); window.scrollTo(0,0); $('view').focus({preventScroll:true});
}
function back() {
  if (page === 'Início') return false;
  if(page==='Histórico'&&editing){if(confirm('Descartar a edição da sessão?')){editing=null;render();}return true;}
  if(page==='Nutrição'&&foodTab!=='Diário'){foodTab='Diário';render();return true;}
  const target = ['Ajustes','Biblioteca','Rotina','Montador','Guias','Atlas','Vídeos'].includes(page) && tabs[previous] ? previous : 'Início';
  go(target); return true;
}
window.ryotaBack = back;
function home() {
  const i = nextPlan(), p = workoutPlan(i), draft = hasSession(i), monday = new Date();
  monday.setDate(monday.getDate() - (monday.getDay()+6)%7);
  const dates = Array.from({length:7},(_,n) => { const d = new Date(monday); d.setDate(d.getDate()+n); return localDate(d); });
  const weekLogs=state.logs.filter(l=>dates.includes(l.date));
  const total=weekLogs.length, sets=statsFor(weekLogs.flatMap(l=>l.items)).sets;
  const weekdays = ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
  const week = dates.map((key,n) => {
    const count = state.logs.filter(l => l.date === key).length, isToday = key === localDate();
    return '<div class="week-day'+(isToday?' today':'')+(count?' trained':'')+'" aria-label="'+weekdays[n]+', '+key.slice(8)+(isToday?', hoje':'')+', '+count+' sessões"><span>'+weekdays[n]+'</span><b>'+key.slice(8)+'</b><i>'+(count?icon('check'):'')+'</i></div>';
  }).join('');
  return '<div class="dateline">'+dateLabel(localDate(),{weekday:'long',day:'numeric',month:'long'})+'</div>'+heading(state.name?'Olá, '+esc(state.name)+'.':'Seu painel')+
    '<article class="hero"><div class="hero-body"><span class="hero-label">'+(draft?'Em andamento':'Próxima sessão')+' <i></i> Ficha '+esc(p[0])+'</span><h2>'+esc(isRotation()?p[0]+' '+(variantOf(i)+1):planName(i))+'</h2><p>'+esc(planName(i))+'<br>'+p.slice(1).length+' exercícios</p>'+
    button(draft?'Continuar treino':'Abrir treino','next','primary','arrow')+'</div></article>'+
    section('Sua semana','<span class="meta">'+dateLabel(dates[0])+' – '+dateLabel(dates[6])+'</span>')+
    '<article class="week-card"><div class="week">'+week+'</div><div class="week-foot"><span class="dot"></span>'+total+' '+(total===1?'sessão':'sessões')+' · '+sets+' séries <button class="textbutton" data-evo="Treinos">Evolução'+icon('arrow')+'</button></div></article>'+
    section('Hoje')+'<div class="today-grid"><button data-go="Nutrição">'+icon('food')+'<b>'+(state.meals[localDate()]||[]).length+'</b><span>Refeições</span></button><button data-go="Nutrição">'+icon('water')+'<b>'+fmt(waterTotal(localDate()))+' <small>ml</small></b><span>Água</span></button><button data-evo="Bem-estar">'+icon('routine')+'<b>'+(state.wellness[localDate()]?.sleep!=null?fmt(state.wellness[localDate()].sleep)+' h':'Diário')+'</b><span>Bem-estar</span></button></div>'+
    section('Acesso rápido')+'<div class="quick-grid">'+link('Biblioteca','Exercícios','book')+link('Rotina','Rotina','routine')+link('Guias','Guias e conhecimentos','book')+link('Atlas','Atlas visual','train')+link('Vídeos','Videoteca offline','play')+link('Montador','Montar ficha','plus')+'</div>';
}
function modelPicker() {
  const active = activeModel();
  const choices = modelosTreino.concat(state.customPlan ? [{id:'custom',nome:'Minha ficha salva',descricao:'Restaure sua última ficha personalizada.',plan:state.customPlan}] : []);
  return '<details class="panel"><summary>Modelos de treino · '+esc(active ? active.nome : 'Personalizado')+'</summary><p>Escolha uma divisão de treino. O PPL alternado é a ficha inicial. Ao mudar de modelo, o histórico continua salvo.</p>'+choices.map(m=>'<div class="logline"><h3>'+esc(m.nome)+'</h3><p>'+esc(m.descricao)+'</p><small>'+m.plan.map(p=>esc(p[0])+' · '+(p.length-1)+' exercícios').join(' / ')+'</small><div class="model-actions"><button class="secondary" data-model="'+m.id+'" '+(same(state.plan,m.plan)?'disabled':'')+'>'+ (same(state.plan,m.plan)?'Modelo ativo':'Usar modelo')+'</button></div></div>').join('')+'<p><small>Referências: PureGym, Tua Saúde e ACE (organização dos movimentos); AAP e AOSSM (técnica, supervisão e recuperação). Modelos adaptáveis, não prescrição individual.</small></p></details>';
}
const fold = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const gruposBiblioteca = () => Array.from(new Set(Object.values(movimentos).flatMap(x=>x.grupos))).sort((a,b)=>a.localeCompare(b,'pt-BR'));
const catalogoAcademia = () => Object.entries(movimentos).filter(([n])=>!['Flexão na parede','Rosca com elástico','Remada com elástico','Supino com halteres no chão','Ponte com calcanhares apoiados'].includes(n));
function matchesMovimento(n,m,q,g) {
 return (!g || m.grupos.includes(g)) && fold([n,m.grupos.join(' '),m.enfase||'',m.grupos.map(x=>atlas[x]||'').join(' '),equipamento(n)].join(' ')).includes(fold(q));
}
function catalog() {
 return heading('Exercícios','Biblioteca de academia · busca por movimento, grupo, porção muscular ou equipamento.')+
 link('Montador','Montar minha ficha','plus')+link('Guias','Guias de academia','book')+link('Atlas','Atlas visual','book')+link('Vídeos','Videoteca offline','book')+
 '<label class="checkrow"><input type="checkbox" id="exercise-favorites" '+(exerciseFavoritesOnly?'checked':'')+'>Mostrar favoritos</label><div class="searchbox">'+icon('search')+'<input id="search" aria-label="Buscar movimento" placeholder="Ex.: tríceps, sóleo, polia" value="'+esc(search)+'"></div><label class="filter">Grupo muscular<select id="group"><option value="">Todos os grupos</option>'+gruposBiblioteca().map(g=>'<option'+(group===g?' selected':'')+'>'+esc(g)+'</option>').join('')+'</select></label><div id="results"></div>'+
 '<details class="panel"><summary>Atlas muscular completo</summary><p>Um exercício pode enfatizar uma região, mas nenhuma variação garante isolamento de uma cabeça muscular. Nem toda região precisa de um exercício separado.</p>'+Object.entries(atlas).map(([g,d])=>'<div class="logline"><h3>'+esc(g)+'</h3><p>'+esc(d)+'</p></div>').join('')+'</details>';
}
function listResults() {
 const matches=catalogoAcademia().filter(([n,m])=>matchesMovimento(n,m,search,group)&&(!exerciseFavoritesOnly||state.favoriteExercises.includes(n)));
 $('results').innerHTML='<small>'+matches.length+' movimentos</small>'+matches.map(([n,m])=>'<details class="panel"><summary>'+esc(n)+'</summary><p>'+esc(m.dica)+'</p><small>'+esc(equipamento(n)+' · '+m.grupos.join(' · '))+'</small>'+(m.enfase?'<p>'+esc(m.enfase)+'</p>':'')+demonstration(n)+'<button class="secondary" data-favorite-exercise="'+esc(n)+'" aria-pressed="'+state.favoriteExercises.includes(n)+'">'+(state.favoriteExercises.includes(n)?'Remover favorito':'Favoritar')+'</button><p><small>Alternativas do mesmo grupo: '+catalogoAcademia().filter(([other,v])=>other!==n&&v.grupos[0]===m.grupos[0]).slice(0,4).map(([other])=>esc(other)).join(' · ')+'</small></p></details>').join('')+(matches.length?'':'<p>Tente outro termo ou grupo muscular.</p>');
}
function savedPlansPanel(){
 return '<details class="panel"><summary>Minhas fichas salvas ('+state.savedPlans.length+')</summary><label>Nome da cópia<input id="saved-plan-name" maxlength="60" placeholder="Ex.: Minha ficha de academia"></label>'+button('Salvar cópia da edição','saveCopy','secondary')+state.savedPlans.map((x,i)=>'<div class="logline"><b>'+esc(x.name)+'</b><p>'+x.plan.map(p=>esc(p[0])).join(' · ')+'</p><div class="segments"><button data-load-copy="'+i+'">Editar cópia</button><button data-remove-copy="'+i+'">Excluir cópia</button></div></div>').join('')+'<p><small>Salvar uma cópia não troca o treino ativo.</small></p></details>';
}
function guidesPage(){
 return heading('Guias e conhecimentos','Conteúdo educativo disponível offline.')+'<article class="panel"><label>Pesquisar guia<input id="guide-query" placeholder="Ex.: descanso, aparelhos, alimentação" value="'+esc(guideQuery)+'"></label><div id="guide-results"></div></article>';
}
function drawGuides(){
 const matches=guiasRyota.filter(x=>fold(x.join(' ')).includes(fold(guideQuery)));
 $('guide-results').innerHTML=matches.map(([g,n,d])=>'<details class="logline"><summary>'+esc(n)+'</summary><small>'+esc(g)+'</small><p>'+esc(d)+'</p></details>').join('')||'<p>Nenhum guia encontrado.</p>';
}
function builder() {
 const p=builderPlan[builderDay];
 return heading('Montador de fichas','Escolha movimentos da biblioteca, organize sua ficha e revise com seu instrutor.')+savedPlansPanel()+
 '<article class="panel"><div class="segments">'+builderPlan.map((x,i)=>'<button data-builder-day="'+i+'" aria-pressed="'+(i===builderDay)+'">'+esc(x[0])+'</button>').join('')+'</div><label>Nome da ficha<input id="builder-name" maxlength="40" value="'+esc(p[0])+'"></label><div id="builder-items"></div>'+button('Salvar minha ficha','builderSave','primary wide','check')+button('Começar PPL vazio','builderEmpty','secondary')+'</article>'+
 '<article class="panel"><h2>Adicionar exercícios</h2><label>Pesquisar<input id="builder-search" value="'+esc(builderSearch)+'" placeholder="Movimento, músculo ou equipamento"></label><label>Grupo<select id="builder-group"><option value="">Todos</option>'+gruposBiblioteca().map(g=>'<option'+(builderGroup===g?' selected':'')+'>'+esc(g)+'</option>').join('')+'</select></label><div id="builder-results"></div></article>';
}
function drawBuilder() {
 const p=builderPlan[builderDay];
 $('builder-items').innerHTML=p.slice(1).map((n,i)=>'<div class="logline"><b>'+esc(n)+'</b><div class="model-actions"><button class="secondary" data-builder-move="'+i+':-1" '+(!i?'disabled':'')+' aria-label="Subir '+esc(n)+'">↑</button><button class="secondary" data-builder-move="'+i+':1" '+(i===p.length-2?'disabled':'')+' aria-label="Descer '+esc(n)+'">↓</button><button class="secondary" data-builder-remove="'+i+'" aria-label="Remover '+esc(n)+'">Remover</button></div></div>').join('') || '<p>Nenhum exercício nesta ficha.</p>';
 $('builder-results').innerHTML=catalogoAcademia().filter(([n,m])=>matchesMovimento(n,m,builderSearch,builderGroup)).map(([n,m])=>'<div class="logline"><b>'+esc(n)+'</b><p><small>'+esc(equipamento(n)+' · '+m.grupos.join(' · '))+'</small></p><button class="secondary" data-builder-add="'+esc(n)+'" '+(p.includes(n)||p.length>=9?'disabled':'')+'>'+(p.includes(n)?'Adicionado':p.length>=9?'Ficha completa':'Adicionar')+'</button></div>').join('') || '<p>Nenhum movimento encontrado.</p>';
}
function bmiPanel(){return '<details class="panel"><summary>Saúde, medidas e IMC</summary><p>O IMC é uma relação matemática entre peso e altura, não uma medida direta de gordura, força ou saúde. Para crianças e adolescentes, a interpretação depende da idade, do sexo e das curvas de crescimento e deve ser feita por profissional de saúde. Medidas não definem metas alimentares.</p><p>Para adultos a partir de 20 anos, esta calculadora é opcional e apenas informativa. Nenhum dado é salvo e o resultado não modifica as sugestões de refeições.</p><form id="bmi-form"><label>Faixa etária<select id="bmi-age"><option value="">Selecione</option><option value="young">Menos de 20 anos</option><option value="adult">20 anos ou mais</option></select></label><div id="bmi-fields" hidden><label>Altura (cm)<input id="bmi-height" type="number" min="100" max="250" step="0.1" inputmode="decimal"></label><label>Peso (kg)<input id="bmi-weight" type="number" min="25" max="350" step="0.1" inputmode="decimal"></label><button class="secondary" type="submit">Calcular IMC informativo</button></div><p id="bmi-result" aria-live="polite"></p></form></details>';}
function routinePage() {
  const checks = state.routine[localDate()] || {};
  return heading('Rotina',dateLabel(localDate(),{weekday:'long',day:'numeric',month:'long'}))+'<article class="panel"><h2>Checklist de hoje</h2>'+habitos.map((h,i)=>'<label class="checkrow"><input type="checkbox" data-habit="'+i+'" '+(checks[i]?'checked':'')+'>'+h+'</label>').join('')+'</article><article class="panel"><label>Anotações pessoais<textarea id="notes" placeholder="O que você quer lembrar?">'+esc(state.notes)+'</textarea></label></article>';
}
function settings() {
  return heading('Ajustes')+'<article class="panel"><label>Seu nome<input id="name" autocomplete="given-name" value="'+esc(state.name)+'"></label></article>'+section('Suas fichas')+link('Montador','Abrir montador de fichas','plus')+'<p>Edite um exercício por linha. Os registros já salvos continuam no histórico.</p>'+state.plan.map((p,i)=>'<details class="panel"><summary>Ficha '+esc(p[0])+' · '+esc(planName(i))+'</summary><label>Exercícios<textarea id="plan-'+i+'">'+esc(p.slice(1).join('\n'))+'</textarea></label></details>').join('')+
    button('Salvar fichas','savePlan','primary','check')+' '+button('Restaurar PPL alternado','resetPlan')+
    section('Backup')+'<article class="panel"><p>Exporte antes de reinstalar. Para migrar da versão anterior, importe aqui o JSON dela. O arquivo inclui dados privados de treinos, peso, sono e alimentação. Guarde-o em local seguro. Seus vídeos pessoais continuam no aparelho e devem ser selecionados de novo.</p>'+button('Exportar JSON','backup')+'<label class="import">Importar arquivo JSON<input type="file" id="restore" accept=".json,application/json"></label></article><small>Ryota Workout • Versão 9.1</small>';
}
function render() {
  $('settings').innerHTML = icon('settings');
  $('nav').innerHTML = Object.entries(tabs).map(([n,g])=>'<button data-go="'+n+'" '+(page===n?'aria-current="page"':'')+'>'+icon(g)+'<span>'+n+'</span></button>').join('');
  const pages = {'Início':home,'Treino':workout,'Biblioteca':catalog,'Montador':builder,'Guias':guidesPage,'Atlas':visualAtlas,'Vídeos':videoLibrary,'Nutrição':food,'Evolução':evolution,'Histórico':historyPage,'Rotina':routinePage,'Ajustes':settings};
  $('view').innerHTML = (!tabs[page]?button('Voltar','back','textbutton','back'):'')+pages[page]();
  if (page==='Biblioteca') listResults();
  if ($('idea')) drawIdea();
  if ($('recipe-results')) drawRecipes();
  if (page==='Montador') drawBuilder();
  if (page==='Guias') drawGuides();
  if (page==='Vídeos') drawVideoLibrary();
}
function changePlan(plan) {
  if (same(plan,state.plan)) { toast('As fichas já estão atualizadas.'); return false; }
  const draft = {}, sessions = {};
  // Reassocie séries pelo movimento mesmo quando o usuário reordenar a ficha.
  plan.forEach((p,dayIndex)=>{
    const old = state.draft[dayIndex], before = state.plan[dayIndex] && workoutPlan(dayIndex).map((n,j)=>j?old?.[j-1]?.swap||n:n);
    if (!old || !before) return;
    const match = {};
    const used = new Set();
    p.slice(1).forEach((name,i)=>{
      const from = before.slice(1).findIndex((n,index)=>n===name && !used.has(index));
      if (from>=0) { used.add(from); if (old[from]) {match[i] = {...old[from]};delete match[i].swap;} }
    });
    if (Object.keys(match).length || (old.date && same(before,p))) { if (old.date) match.date=old.date; draft[dayIndex]=match;
      // A ordem da primeira variação é a base do editor.
      sessions[dayIndex]={...state.sessions[dayIndex],variant:0}; }
  });
  if ((Object.keys(state.draft).length||state.plan.some((p,i)=>hasSession(i))) && !confirm('Aplicar a mudança? Só os rascunhos de movimentos mantidos na mesma ficha serão preservados.')) return false;
  state.plan=plan; state.draft=draft; state.sessions=sessions; day=nextPlan(); save(); render(); toast('Fichas atualizadas.'); return true;
}
function backup() {
  const json=JSON.stringify(state);
  if (window.ForgeAndroid && window.ForgeAndroid.exportBackup) window.ForgeAndroid.exportBackup(json);
  else {
    const url=URL.createObjectURL(new Blob([json],{type:'application/json'})), a=document.createElement('a');
    a.href=url; a.download='ryota-workout-9-1-backup.json'; a.click(); setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
}
function restore(file) {
  if (!file) return;
  const reader=new FileReader();
  reader.onload=()=>{
    try {
      const raw=JSON.parse(reader.result);
      if (raw.version!=null && (!Number.isInteger(raw.version) || raw.version<1 || raw.version>fresh().version)) throw Error();
      const imported=normalize(raw,raw.version==null || raw.version<7);
      if (!confirm('Substituir os dados deste aparelho pelos dados do backup?')) return;
      if(commitChange(()=>{state=imported;})){day=nextPlan(); editMeal=-1; mealDraft=null;editing=null;pointIndex=-1;foodTab='Diário';render();tick();toast('Backup importado.');}
    } catch(e) { toast('Arquivo inválido ou versão de backup incompatível.'); }
  };
  reader.onerror=()=>toast('Não foi possível ler o arquivo.'); reader.readAsText(file);
}
function tick() {
  tickSession();
  const banner=$('timer'), remaining=Math.ceil((state.timerEnd-Date.now())/1000);
  banner.hidden=!(remaining>0);
  if (remaining>0) {
    if (!banner.firstChild) banner.innerHTML='<div>'+icon('clock')+'<span>Descanso <b id="timeleft"></b></span>'+button('+15 s','moreTime','textbutton')+button('Encerrar','stopTimer','textbutton')+'</div>';
    $('timeleft').textContent=Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0');
  } else if (state.timerEnd) { state.timerEnd=0; save(); toast('Descanso concluído.'); }
  if (lastDate!==localDate()) {
    const old=lastDate; lastDate=localDate();
    if (page==='Início'||page==='Rotina') render();
    if (page==='Treino') { $('session-date').max=lastDate; if (!(state.draft[day]||{}).date) $('session-date').value=lastDate; }
    if (page==='Evolução'&&$('weight-date')) $('weight-date').max=lastDate;
    if (page==='Evolução'&&$('well-date')) $('well-date').max=lastDate;
    if (page==='Nutrição'&&$('food-date')) { $('food-date').max=lastDate; if (foodDate===old && editMeal<0 && !$('meal-note').value) { foodDate=lastDate; render(); } }
  }
}
document.addEventListener('click', event=>{
  const el=event.target.closest('button'); if (!el) return;
  const a=el.dataset;
  if(a.favoriteExercise!==undefined || a.favoriteRecipe!==undefined){
    const isExercise=a.favoriteExercise!==undefined, key=isExercise?'favoriteExercises':'favoriteRecipes',name=isExercise?a.favoriteExercise:a.favoriteRecipe;
    const list=state[key], i=list.indexOf(name); if(i>=0)list.splice(i,1);else list.push(name);save();
    if(isExercise && exerciseFavoritesOnly && i>=0){listResults();return;}
    if(!isExercise && recipeFavoritesOnly && i>=0){drawRecipes();return;}
    el.setAttribute('aria-pressed',String(i<0));el.textContent=i<0?(isExercise?'Remover favorito':'Remover favorita'):'Favoritar';return;
  }
  if(a.loadCopy!==undefined){const item=state.savedPlans[Number(a.loadCopy)];if(item&&confirm('Abrir esta cópia no montador?')){builderPlan=copy(item.plan);builderDay=0;render();}return;}
  if(a.removeCopy!==undefined){if(confirm('Excluir somente esta cópia salva?')){state.savedPlans.splice(Number(a.removeCopy),1);save();render();}return;}
  if (a.builderDay!==undefined) { builderDay=Number(a.builderDay); render(); return; }
  if (a.builderAdd!==undefined) { const p=builderPlan[builderDay]; if(movimentos[a.builderAdd]&&!p.includes(a.builderAdd)&&p.length<9) p.push(a.builderAdd); drawBuilder(); return; }
  if (a.builderRemove!==undefined) { builderPlan[builderDay].splice(Number(a.builderRemove)+1,1); drawBuilder(); return; }
  if (a.builderMove!==undefined) { const [i,d]=a.builderMove.split(':').map(Number),p=builderPlan[builderDay],j=i+d; if(j>=0&&j<p.length-1) [p[i+1],p[j+1]]=[p[j+1],p[i+1]]; drawBuilder(); return; }
  if (a.model) {
    const model = a.model==='custom' ? {nome:'Minha ficha salva',plan:state.customPlan} : modelosTreino.find(m=>m.id===a.model);
    if (!model || !model.plan || same(state.plan,model.plan)) return;
    if (!confirm('Trocar para '+model.nome+'? O histórico e o diário serão mantidos.')) return;
    const previousCustom=state.customPlan;
    if (!activeModel()) state.customPlan=copy(state.plan);
    if (!changePlan(copy(model.plan))) state.customPlan=previousCustom;
    else { save(); render(); }
    return;
  }
  if(a.side){visualSide=a.side;visualGroup=regioesVisuais.find(x=>x[1]===visualSide)[0];render();return;}
  if(a.region){visualGroup=a.region;render();return;}
  if(a.atlasCatalog){group=a.atlasCatalog;search='';exerciseFavoritesOnly=false;go('Biblioteca');return;}
  if (a.go) { go(a.go); return; }
  if (a.day!==undefined) { day=Number(a.day); render(); return; }
  if (a.rest) { state.timerEnd=Date.now()+Number(a.rest)*1000; save(); tick(); return; }
  if (a.delete!==undefined && confirm('Excluir esta sessão do histórico?')) { state.logs.splice(Number(a.delete),1); day=nextPlan();save(); render(); return; }
  switch (a.act) {
    case 'saveCopy': {
      const name=$('saved-plan-name').value.trim();
      if(!name||builderPlan.some(p=>!p[0].trim()||p.length<2)){toast('Informe um nome e complete as fichas.');break;}
      if(state.savedPlans.length>=30){toast('Limite de 30 cópias. Exclua uma cópia antiga.');break;}
      state.savedPlans.push({name,plan:copy(builderPlan)});save();render();toast('Cópia salva.');break;
    }
    case 'builderEmpty': if(confirm('Limpar a edição atual? Sua ficha ativa permanece até salvar.')) { builderPlan=[['Push'],['Pull'],['Legs']]; builderDay=0; render(); } break;
    case 'builderSave': {
      if(builderPlan.some(p=>!p[0].trim()||p.length<2)) { toast('Dê nome e inclua um exercício em cada ficha.'); break; }
      if(changePlan(copy(builderPlan))) { state.customPlan=copy(state.plan); save(); go('Treino'); } break;
    }
    case 'personalVideos': if(window.ForgeAndroid&&window.ForgeAndroid.personalVideoLibrary) window.ForgeAndroid.personalVideoLibrary(); else toast('Disponível no aplicativo Android.'); break;
    case 'back': back(); break;
    case 'next': day=nextPlan(); go('Treino'); break;
    case 'record': record(); break;
    case 'stopTimer': state.timerEnd=0; save(); tick(); break;
    case 'backup': backup(); break;
    case 'resetPlan': if (confirm('Restaurar o PPL alternado padrão?')) { const previousCustom=state.customPlan; if (!activeModel()) state.customPlan=copy(state.plan); if (!changePlan(copy(pplPadrao))) state.customPlan=previousCustom; } break;
    case 'savePlan': {
      const plan=state.plan.map((p,i)=>[p[0],...$('plan-'+i).value.split('\n').map(x=>x.trim()).filter(Boolean)]);
      if (plan.some(p=>p.length<2)) toast('Inclua pelo menos um exercício em cada ficha.'); else changePlan(plan); break;
    }
  }
});
function draftForDay() { return state.draft[day] || (state.draft[day]={}); }
document.addEventListener('input', event=>{
  const el=event.target, a=el.dataset;
  if (a.item!==undefined && a.key==='note') {
    getDraftItem(a.item).note=el.value; save();
  } else if (el.id==='search') { search=el.value; listResults(); }
  else if(el.id==='recipe-query'){recipeQuery=el.value;drawRecipes();}
  else if(el.id==='guide-query'){guideQuery=el.value;drawGuides();}
  else if(el.id==='video-search'){videoSearch=el.value;drawVideoLibrary();}
  else if(el.id==='builder-search'){builderSearch=el.value;drawBuilder();}
  else if(el.id==='builder-name'){builderPlan[builderDay][0]=el.value;}
  else if (el.id==='name' || el.id==='notes') { state[el.id]=el.value; save(); }
});
document.addEventListener('change', event=>{
  const el=event.target, a=el.dataset;
  if (a.key==='done') {
    getDraftItem(a.item).done=el.checked; save();updateCount();
  } else if (a.habit!==undefined) {
    const key=localDate(); (state.routine[key] || (state.routine[key]={}))[a.habit]=el.checked; save();
  } else if (el.id==='session-date') { draftForDay().date=el.value; save(); }
  else if (el.id==='group') { group=el.value; listResults(); }
  else if(el.id==='exercise-favorites'){exerciseFavoritesOnly=el.checked;listResults();}
  else if(el.id==='recipe-favorites'){recipeFavoritesOnly=el.checked;drawRecipes();}
  else if(el.id==='video-group'){videoFilter=el.value;drawVideoLibrary();}
  else if(el.id==='builder-group'){builderGroup=el.value;drawBuilder();}
  else if(el.id==='recipe-filter'){foodFilter=el.value;drawRecipes();}
  else if(el.id==='recipe-preference'){foodPreference=el.value;drawRecipes();}
  else if(el.id==='bmi-age'){
    $('bmi-fields').hidden=el.value!=='adult';
    $('bmi-height').value=''; $('bmi-weight').value='';
    $('bmi-result').textContent=el.value==='young'?'Para essa idade, converse com um profissional sobre crescimento e alimentação.':'';
  }
  else if (el.id==='meal-type') { mealType=Number(el.value); drawIdea(); }
  else if (el.id==='restore') { restore(el.files[0]); el.value=''; }
});
document.addEventListener('submit', event=>{
  if(event.target.id==='bmi-form'){
    event.preventDefault();
    if($('bmi-age').value!=='adult') return;
    const h=Number($('bmi-height').value)/100,w=Number($('bmi-weight').value);
    $('bmi-result').textContent=h>=1&&h<=2.5&&w>=25&&w<=350?'IMC matemático: '+(w/(h*h)).toLocaleString('pt-BR',{maximumFractionDigits:1})+' kg/m². Não é diagnóstico nem meta alimentar.':'Confira os valores informados.';
    return;
  }
});
render(); tick(); setInterval(tick,500);
if (recovery) toast('Um registro local não pôde ser lido. Confira seus dados em Ajustes.');
