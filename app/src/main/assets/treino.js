const fmt=n=>Number(n).toLocaleString('pt-BR',{maximumFractionDigits:2});
const present=x=>x!==null&&x!==undefined&&x!=='';
const logsByDate=()=>state.logs.map((log,i)=>({log,i})).sort((a,b)=>String(b.log.date).localeCompare(String(a.log.date))||a.i-b.i);
const blankSet=()=>({kg:'',r:''});
function seriesOf(x={}) {
  if(x.sets?.length)return x.sets;
  // Antes da versão 9 uma única carga valia para as duas séries.
  return [{kg:x.kg??'',r:x.r??''},{kg:present(x.b)?x.kg??'':'',r:x.b??''}];
}
const populated=x=>seriesOf(x).filter(v=>present(v.r)||present(v.kg));
const unitFor=x=>(x.unit==='s'||info(x.name).unidade==='s'?'s':'rep.')+(info(x.name).porLado?' por lado':'');
const summarySets=x=>populated(x).map(v=>[present(v.kg)?fmt(v.kg)+' kg':'',present(v.r)?fmt(v.r)+' '+unitFor(x):''].filter(Boolean).join(' × ')).join('  ·  ');
function hasValues(x){return !!(x&&(x.done||textValue(x.note).trim()||populated(x).length));}
function seriesFields(i,x,unit){
  const sets=seriesOf(x);
  return `<div class="set-line labels"><span>Série</span><span>kg</span><span>${unit}</span><span></span></div>`+
    sets.map((v,j)=>{
      const field=(key,attr)=>`<input type="number" inputmode="${key==='kg'?'decimal':'numeric'}" step="${key==='kg'?'any':'1'}" min="${key==='kg'?0:1}" data-item="${i}" data-set="${j}" data-field="${key}" data-key="${attr}" value="${esc(v[key])}" aria-label="Série ${j+1}, ${key==='kg'?'kg':unit}" placeholder="—">`;
      return `<div class="set-line"><b>${j+1}</b>${field('kg',j===0?'kg':'kg'+j)}${field('r',j===0?'r':j===1?'b':'r'+j)}
      <button type="button" class="icon-button" data-delset="${i}" data-n="${j}" aria-label="Remover série ${j+1}">${icon('close')}</button></div>`;
    }).join('')+`<div class="row-title"><button type="button" class="textbutton" data-addset="${i}">${icon('plus')}Adicionar série</button>
    ${page==='Treino'?'<button class="textbutton pause" data-rest="90">'+icon('clock')+'90 s</button>':''}</div>`;
}
function isRotation(){return activeModel()?.id==='ppl-completo';}
function variantOf(i){
  if(!isRotation())return 0;
  if(state.sessions[i]?.variant!=null)return state.sessions[i].variant;
  const last=logsByDate().find(({log})=>log.day===state.plan[i][0]&&[0,1].includes(log.variant));
  return last?1-last.log.variant:0;
}
const workoutPlan=i=>variantOf(i)?pplAlternado[i]:state.plan[i];
const liveName=i=>state.draft[day]?.[i]?.swap||workoutPlan(day)[i+1];
const sessionMeta=()=>state.sessions[day]||(state.sessions[day]={variant:variantOf(day)});
const getDraftItem=i=>{
  const d=draftForDay();sessionMeta();
  return d[i]||(d[i]={});
};
const sessionMs=meta=>(meta.elapsed||0)+(meta.started?Math.max(0,Date.now()-meta.started):0);
function elapsedText(ms){
  const s=Math.floor(ms/1000), two=n=>String(n).padStart(2,'0');
  return (s>=3600?two(Math.floor(s/3600))+':':'')+two(Math.floor(s/60)%60)+':'+two(s%60);
}
function tickSession(){
 if($('elapsed'))$('elapsed').textContent=elapsedText(sessionMs(state.sessions[day]||{}));
}
function previousItem(n){
 for(const {log} of logsByDate()){
  if(log.date>(state.draft[day]?.date||localDate()))continue;
  const x=log.items.find(v=>v.name===n&&populated(v).length);
  if(x)return {x,date:log.date};
 }
}
function exerciseCard(i){
 const name=liveName(i),x=state.draft[day]?.[i]||{},m=info(name),last=previousItem(name);
 const alternatives=(trocas.find(g=>g.includes(name))||[]).filter(n=>n!==name&&!workoutPlan(day).slice(1).some((v,index)=>liveName(index)===n));
 const gear=movimentos[name]?equipamento(name):'';
 const unit=m.unidade+(m.porLado?' por lado':'');
 return `<article class="exercise" id="ex-${i}">
   <div class="exercise-top"><b class="index">${String(i+1).padStart(2,'0')}</b><div><div class="eyebrow">${esc(m.grupos[0])}</div><h3>${esc(name)}</h3></div>
   <label class="done"><input type="checkbox" data-item="${i}" data-key="done" ${x.done?'checked':''} aria-label="Concluir ${esc(name)}"><span>${icon('check')}</span></label></div>
   <small class="target">${esc(gear)} ${gear?'·':''} ${m.unidade==='s'?'Tempo confortável':'1–2 séries de 8–12 '+unit}</small>
   <div class="how">${demonstration(name)}
   ${alternatives.length?`<details class="swap"><summary>${icon('swap')}Trocar</summary>${alternatives.map(n=>`<button class="secondary" data-swap="${i}" data-choice="${esc(n)}">${esc(n)}</button>`).join('')}<p>Só para esta sessão. A ficha original fica salva.</p></details>`:''}</div>
   ${last?`<div class="last"><small>Última vez · ${dateLabel(last.date)}</small><p>${esc(summarySets(last.x))}</p>${populated(last.x).some(v=>present(v.kg))?`<button class="textbutton" data-repeatload="${i}">Usar cargas anteriores</button>`:''}</div>`:''}
   <div id="sets-${i}">${seriesFields(i,x,unit)}</div>
   <details ${x.note?'open':''}><summary>Anotação</summary><input data-item="${i}" data-key="note" aria-label="Observação de ${esc(name)}" placeholder="Ajuste do banco, execução…" value="${esc(x.note)}"></details>
 </article>`;
}
const effortLabels=['Confortável','Moderada','Difícil'];
const opts=(items,selected)=>items.map(n=>`<option ${n===selected?'selected':''}>${esc(n)}</option>`).join('');
function workout(){
 const p=workoutPlan(day),meta=state.sessions[day]||{},d=state.draft[day]||{},names=p.slice(1);
 const done=names.filter((_,i)=>d[i]?.done).length;
 const abc=state.plan.map((row,i)=>`<button data-day="${i}" aria-pressed="${day===i}">${['Push','Pull','Legs'].includes(row[0])?String.fromCharCode(65+i)+' · ':''}${esc(row[0])}</button>`).join('');
 return heading('Treino')+`<div class="segments abc">${abc}</div>
   <article class="panel accent training">
   <div class="row-title"><div class="eyebrow">${esc(activeModel()?.nome||'Minha ficha')}</div>
   ${isRotation()?`<div class="switch">${[0,1].map(j=>`<button data-variant="${j}" aria-label="Variação ${j+1}" aria-pressed="${variantOf(day)===j}">${j+1}</button>`).join('')}</div>`:''}</div>
   <h2>${esc(planName(day))}</h2>
   ${activeModel()?.id.startsWith('ppl-')?'<p class="hint">'+resumoPPL[day]+'</p>':''}
   <div class="row-title"><span id="count">${done} de ${names.length} concluídos</span><b id="elapsed">${elapsedText(sessionMs(meta))}</b></div>
   <progress id="progress" max="${names.length}" value="${done}"></progress>
   <div class="row-title"><button class="primary" data-act="sessionClock">${icon('clock')}${meta.started?'Pausar':meta.elapsed?'Retomar':'Iniciar treino'}</button>
   <details class="rest"><summary>Descanso</summary><div class="rest-choices">${[60,90,120].map(n=>`<button data-rest="${n}">${n} s</button>`).join('')}</div></details></div>
   <details class="intro"><summary>Orientações e aquecimento</summary>
   <p>Faça 2 ou 3 sessões de força em dias alternados, com tempo para se recuperar. Um exemplo é segunda, quarta e sexta. Se faltar, retome a sequência quando puder.</p>
   <p>Aqueça por 5 a 10 minutos com movimento leve e ensaie o primeiro exercício sem carga ou com carga leve. Aprenda os ajustes com um instrutor. Se sentir dor, pare.</p>
   <p>Uma ou duas séries confortáveis são um ponto de partida. Descanse quanto precisar. Quando a técnica estiver consistente, revise a progressão com quem acompanha o treino. O cronômetro é opcional.</p>
   ${isRotation()?'<p>As variações 1 e 2 se alternam após salvar cada ficha. Escolha apenas uma por sessão. Toque em Trocar se o aparelho estiver ocupado.</p>':''}
   <p>Registre a carga indicada no aparelho ou a de cada halter. Nos exercícios livres, deixe os kg em branco. Use o mesmo critério para comparar sessões.</p></details></article>
   ${state.logs.some(l=>l.date===localDate()||l.date===offsetDay(localDate(),-1))&&!hasSession(day)?'<p class="hint">Você registrou um treino recente. Reserve tempo para descansar entre as sessões.</p>':''}
   <details class="panel config"><summary>Fichas e personalização</summary>${modelPicker()}${link('Montador','Montar minha ficha','plus')}</details>
   ${section('Exercícios','<small>Rascunho automático</small>')}${names.map((_,i)=>exerciseCard(i)).join('')}
   <article class="panel"><label>Data da sessão<input type="date" id="session-date" max="${localDate()}" value="${esc(d.date||localDate())}"></label>
   <label>Esforço percebido<select id="effort"><option value="">Opcional</option>${opts(effortLabels,meta.feeling)}</select></label>
   <label>Notas do treino<textarea id="work-note" placeholder="O que funcionou hoje?">${esc(meta.note)}</textarea></label>
   ${button('Salvar sessão','record','primary wide','check')}${button('Descartar rascunho','discard','textbutton danger')}</article>`+link('Biblioteca','Consultar biblioteca','book');
}
function cleanItem(x,name){
 const sets=populated(x);
 if(sets.some(v=>(present(v.kg)&&(!Number.isFinite(+v.kg)||+v.kg<0))||(present(v.r)&&(!Number.isSafeInteger(+v.r)||+v.r<1))))throw Error('Confira os valores das séries.');
 return {name,unit:x.unit||info(name).unidade,sets,done:!!x.done,note:textValue(x.note),kg:sets[0]?.kg??'',r:sets[0]?.r??'',b:sets[1]?.r??''};
}
function record(){
 const p=workoutPlan(day),meta=state.sessions[day]||{},d=state.draft[day]||{},date=$('session-date').value;
 if(!dateOK(date)||date>localDate())return toast('Escolha uma data válida até hoje.');
 const invalid=$('view').querySelector('input:invalid');if(invalid)return invalid.reportValidity();
 const items=[];
 try{p.slice(1).forEach((_,i)=>{if(hasValues(d[i]))items.push(cleanItem(d[i],liveName(i)));});}
 catch(e){return toast(e.message);}
 if(!items.length)return toast('Registre uma série ou marque um exercício concluído.');
 const log={day:p[0],date,items,duration:Math.round(sessionMs(meta)/1000),feeling:meta.feeling||'',note:meta.note||''};
 if(isRotation())log.variant=variantOf(day);
 if(commitChange(()=>{state.logs.unshift(log);delete state.draft[day];delete state.sessions[day];state.timerEnd=0;})){
  day=nextPlan();historySearch='';historyDay='';tick();go('Histórico');toast('Treino salvo · '+items.length+' exercícios');
 }
}
function refreshSets(i,focus=false){
 const x=page==='Histórico'?editing.items[i]:getDraftItem(i);
 $('sets-'+i).innerHTML=seriesFields(i,x,unitFor({...x,name:page==='Treino'?liveName(i):x.name}));
 if(page==='Treino')save();
 if(focus)$('sets-'+i).querySelector('.set-line:nth-last-child(2) input')?.focus();
}
function editSets(i){
 const x=page==='Histórico'?editing.items[i]:getDraftItem(i);
 if(!x.sets?.length)x.sets=seriesOf(x);return x.sets;
}
function trainingClick(a){
 if(a.variant!==undefined){
  if(variantOf(day)===+a.variant)return;
  if(hasSession(day))return toast('Salve ou descarte o rascunho antes de trocar de variação.');
  sessionMeta().variant=+a.variant;save();render();
 }else if(a.addset!==undefined){
  editSets(+a.addset).push(blankSet());refreshSets(+a.addset,true);
 }else if(a.delset!==undefined){
  const i=+a.delset,sets=editSets(i),x=sets[+a.n];
  if((present(x.r)||present(x.kg))&&!confirm('Remover os dados desta série?'))return;
  sets.splice(+a.n,1);if(!sets.length)sets.push(blankSet());refreshSets(i);
 }else if(a.repeatload!==undefined){
  const i=+a.repeatload,last=previousItem(liveName(i)),sets=editSets(i);
  if(!last||!populated(last.x).some(x=>present(x.kg)))return toast('A sessão anterior não tem cargas.');
  if(sets.some(x=>present(x.kg))&&!confirm('Substituir os kg pelas cargas da sessão anterior?'))return;
  populated(last.x).forEach((v,j)=>{if(!sets[j])sets.push(blankSet());sets[j].kg=v.kg??'';});refreshSets(i);
 }else if(a.swap!==undefined){
  const i=+a.swap;
  if(hasValues(state.draft[day]?.[i])&&!confirm('Trocar o exercício e limpar as séries e notas dele neste rascunho?'))return;
  sessionMeta();draftForDay()[i]={swap:a.choice};save();render();
  updateCount();$('ex-'+i).scrollIntoView({block:'start'});
 }else if(a.act==='discard'&&confirm('Descartar o rascunho desta ficha?')){
  delete state.draft[day];delete state.sessions[day];state.timerEnd=0;save();tick();render();scrollTo(0,0);
 }else if(a.act==='sessionClock'){
  const meta=sessionMeta();meta.elapsed=sessionMs(meta);meta.started=meta.started?0:Date.now();
  if(!draftForDay().date)draftForDay().date=localDate();save();render();
 }else if(a.act==='moreTime'){state.timerEnd+=15000;save();tick();}
}
function updateCount(){
 const boxes=[...document.querySelectorAll('[data-key="done"]')],done=boxes.filter(x=>x.checked).length;
 $('count').textContent=done+' de '+boxes.length+' concluídos';$('progress').value=done;
}
document.addEventListener('click',e=>{const el=e.target.closest('button');if(el)trainingClick(el.dataset);});
document.addEventListener('input',e=>{
 const el=e.target,a=el.dataset;
 if(a.set!==undefined){editSets(+a.item)[+a.set][a.field]=el.value;if(page==='Treino')save();}
 if(el.id==='work-note'){sessionMeta().note=el.value;save();}
 if(el.id==='effort'){sessionMeta().feeling=el.value;save();}
});
