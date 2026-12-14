let rangeDays=90,evoTab='Treinos',evoName='',evoMetric='kg',pointIndex=-1,wellDate=localDate();
let historyDay='',historySearch='',editing=null,editIndex=-1;
const inWindow=key=>dateOK(key)&&key<=localDate()&&(!rangeDays||key>=offsetDay(localDate(),1-rangeDays));
const briefDate=d=>dateLabel(d,{day:'2-digit',month:'2-digit'});
const longDate=d=>dateLabel(d,{day:'2-digit',month:'2-digit',year:'numeric'});
const stats=rows=>'<div class="stats">'+rows.map(([value,name])=>`<div><b>${esc(value)}</b><small>${esc(name)}</small></div>`).join('')+'</div>';
const statsFor=items=>{
 const t={sets:0,reps:0,seconds:0,kg:null,volume:null};
 for(const x of items){
   const timed=x.unit==='s'||info(x.name).unidade==='s';
   for(const v of populated(x)){
     if(present(v.kg)&&Number.isFinite(+v.kg))t.kg=Math.max(t.kg||0,+v.kg);
     if(!present(v.r)||!Number.isFinite(+v.r)||+v.r<=0)continue;
     t.sets++;if(timed)t.seconds+=+v.r;
     else{t.reps+=+v.r;if(present(v.kg)&&Number.isFinite(+v.kg))t.volume=(t.volume||0)+v.kg*v.r;}
   }
 }
 return t;
};
function plot(rows,unit,label){
 if(!rows.length)return `<p class="hint">Ainda não há dados de ${esc(label.toLowerCase())} nesse período.</p>`;
 const selected=pointIndex>=0&&pointIndex<rows.length?pointIndex:rows.length-1;
 const r=rows[selected],values=rows.map(o=>o.value);
 const max=Math.max(...values),min=Math.min(...values),spread=max-min||1;
 const xy=rows.map((o,i)=>[rows.length>1?16+274*i/(rows.length-1):153,max===min?64:105-82*(o.value-min)/spread]);
 const path=xy.map(([x,y],i)=>(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)).join(' ');
 const [x,y]=xy[selected];
 return `<div class="row-title chart-head"><div><span class="eyebrow">${esc(label)}</span><h2>${fmt(r.value)} <small>${esc(unit)}</small></h2></div><span class="meta">${longDate(r.date)}</span></div>
 ${rows.length>1?`<svg viewBox="0 0 308 124" class="chart" role="img" aria-label="${esc(label)} por registro, de ${fmt(min)} a ${fmt(max)} ${esc(unit)}">
 <defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ff4044" stop-opacity=".33"/><stop offset="1" stop-color="#ff4044" stop-opacity=".01"/></linearGradient></defs>
 ${[23,64,105].map(v=>`<path d="M6 ${v}H301" stroke="#483f42" stroke-dasharray="3 4"/>`).join('')}
 <path fill="url(#fill)" d="${path}L290 122H16Z"/><path d="${path}" stroke="#ff5755" fill="none" stroke-linejoin="round" stroke-width="2.5"/>
 <path d="M${x} 7V118" stroke="#fba29d" stroke-dasharray="3 3"/><circle cx="${x}" cy="${y}" r="5" fill="#1c0c0d" stroke="#ff7069" stroke-width="3"/>
 ${xy.map(([cx,cy],i)=>`<circle cx="${cx}" cy="${cy}" r="9" fill="transparent" data-point="${i}"/>`).join('')}</svg>
 <div class="row-title axis"><small>${briefDate(rows[0].date)}</small><small>${rows.length} registros</small><small>${briefDate(rows[rows.length-1].date)}</small></div>
 <div class="row-title chart-controls"><button class="icon-button" data-point="${selected-1}" aria-label="Anterior" ${!selected?'disabled':''}>${icon('back')}</button>
 <small>${esc(r.detail||longDate(r.date))}</small>
 <button class="icon-button" data-point="${selected+1}" aria-label="Próximo" ${selected===rows.length-1?'disabled':''}>${icon('arrow')}</button></div>`:'<p>O gráfico aparece a partir do segundo registro.</p>'}`;
}
function evoWorkout(){
 const logs=logsByDate().filter(x=>inWindow(x.log.date)).map(x=>x.log);
 const all=logs.flatMap(x=>x.items),s=statsFor(all);
 const names=[...new Set(all.map(x=>x.name))];
 if(!names.includes(evoName))evoName=names[0]||'';
 const rows=logs.slice().reverse().map(l=>({date:l.date,items:l.items.filter(x=>x.name===evoName)})).filter(x=>x.items.length).map(x=>({...x,...statsFor(x.items)}));
 const timed=info(evoName).unidade==='s'||rows.some(x=>x.seconds);
 const metrics=timed?{seconds:['Tempo','s'],sets:['Séries','séries']}:{kg:['Carga','kg'],reps:['Repetições','rep.'],sets:['Séries','séries'],volume:['Volume','kg × rep.']};
 if(!metrics[evoMetric])evoMetric=timed?'seconds':'kg';
 const [label,unit]=metrics[evoMetric];
 const series=rows.filter(x=>x[evoMetric]!=null&&(evoMetric==='kg'||x[evoMetric]>0)).map(x=>({...x,value:x[evoMetric],detail:x.items.map(summarySets).filter(Boolean).join(' · ')}));
 const groups={};
 for(const l of logs)for(const item of l.items){
  const g=info(item.name).grupos[0];groups[g]=(groups[g]||0)+statsFor([item]).sets;
 }
 const dist=Object.entries(groups).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 const mins=Math.round(logs.reduce((acc,x)=>acc+(Number(x.duration)||0),0)/60);
 return stats([[logs.length,'Sessões'],[s.sets,'Séries'],[mins?fmt(mins):'—','Minutos']])+
 (!names.length?`<section class="panel empty"><span class="tileicon">${icon('trend')}</span><h2>Acompanhe suas cargas</h2><p>Salve uma sessão com kg ou repetições para ver os dados por exercício.</p>${button('Abrir treino','next','primary','arrow')}</section>`:
 `${section('Por exercício')}<article class="panel"><select aria-label="Escolher exercício" id="evo-exercise">${opts(names,evoName)}</select>
 <div class="segments compact">${Object.entries(metrics).map(([k,[n]])=>`<button data-metric="${k}" aria-pressed="${evoMetric===k}">${esc(n)}</button>`).join('')}</div>
 ${plot(series,unit,label)}
 <details><summary>Como ler os registros</summary><p>Um ponto por sessão, em ordem de data. A carga é a maior registrada no exercício naquele treino. Séries contam quando há repetições ou segundos. O volume soma kg × repetições apenas onde ambos foram informados, sem duplicar os lados ou halteres.</p><p>Compare o mesmo aparelho, amplitude e técnica. As cargas de máquinas diferentes podem variar.</p></details></article>
 <details class="panel"><summary>Registros de ${esc(evoName)}</summary>${rows.slice().reverse().map(x=>`<div class="logline"><b>${longDate(x.date)}</b>${x.items.map(it=>`<p>${esc(summarySets(it)||'Sem valores')} ${esc(it.note)}</p>`).join('')}</div>`).join('')}</details>
 ${section('Resumo do período')}${stats([[new Set(logs.map(x=>x.date)).size,'Dias ativos'],[fmt(s.reps),'Repetições'],[names.length,'Exercícios']])}
 ${dist.length?`<article class="panel"><h3>Séries por grupo principal</h3>${dist.map(([g,n])=>`<div class="bar"><div class="row-title"><span>${esc(g)}</span><b>${n}</b></div><progress max="${dist[0][1]}" value="${n}"></progress></div>`).join('')}</article>`:''}${link('Histórico','Ver sessões','history')}`);
}
function evoBody(){
 const rows=Object.keys(state.weights).filter(inWindow).sort().map(date=>({date,value:state.weights[date].kg,detail:state.weights[date].note}));
 return `<article class="panel">${plot(rows,'kg','Peso corporal')}<p class="hint">Registro opcional e privado. O peso varia com o crescimento, a hidratação e o horário. Para interpretar mudanças, converse com um profissional de saúde.</p></article>
 <form class="panel" id="weight-form"><h3>Registrar peso</h3>
 <div class="two"><label>Data<input type="date" id="weight-date" required max="${localDate()}" value="${localDate()}"></label>
 <label>Peso em kg<input id="weight-value" inputmode="decimal" required placeholder="kg" maxlength="9"></label></div>
 <label>Observação opcional<input maxlength="240" id="weight-note"></label>
 <button class="primary wide">Salvar registro</button></form>
 ${rows.length?section('Registros do período'):''}${rows.reverse().map(r=>`<article class="panel"><div class="row-title"><div><small>${longDate(r.date)}</small><h3>${fmt(r.value)} kg</h3></div>
 <div><button class="icon-button" aria-label="Editar peso" data-weight="${r.date}">${icon('edit')}</button><button class="icon-button" aria-label="Excluir peso" data-dropweight="${r.date}">${icon('close')}</button></div></div>
 ${r.detail?`<p>${esc(r.detail)}</p>`:''}</article>`).join('')}`;
}
function evoWellness(){
 const x=state.wellness[wellDate]||{};
 const rows=Object.keys(state.wellness).sort().filter(inWindow).map(date=>({date,...state.wellness[date]}));
 const sleep=rows.filter(d=>d.sleep!=null).map(d=>({date:d.date,value:d.sleep,detail:[d.energy,d.feeling].filter(Boolean).join(' · ')}));
 return `<form class="panel" id="well-form"><h2>Como você está?</h2>
 <div class="two"><label>Data<input id="well-date" required type="date" value="${wellDate}" max="${localDate()}"></label><label>Sono em horas<input id="sleep" type="number" inputmode="decimal" min="0" max="24" step="any" placeholder="Opcional" value="${esc(x.sleep)}"></label></div>
 <div class="two"><label>Energia<select id="energy"><option value="">Escolher</option>${opts(['Baixa','Estável','Alta'],x.energy)}</select></label>
 <label>Recuperação<select id="feeling"><option value="">Escolher</option>${opts(['Descansado','Um pouco cansado','Cansado'],x.feeling)}</select></label></div>
 <label>Notas<input id="well-note" maxlength="500" value="${esc(x.note)}" placeholder="Como foi seu dia?"></label>
 <button class="primary wide">Salvar no diário</button></form>
 <article class="panel">${plot(sleep,'h','Sono')}</article>
 ${rows.reverse().map(d=>`<div class="panel"><div class="row-title"><b>${longDate(d.date)}</b><div><button class="icon-button" aria-label="Editar anotação" data-checkin="${d.date}">${icon('edit')}</button><button class="icon-button" aria-label="Excluir anotação" data-dropwell="${d.date}">${icon('close')}</button></div></div><small>${esc([d.sleep!=null?fmt(d.sleep)+' h':'',d.energy?'Energia '+d.energy.toLowerCase():'',d.feeling].filter(Boolean).join(' · '))}</small><p>${esc(d.note)}</p></div>`).join('')}
 ${link('Rotina','Checklist da rotina','routine')}`;
}
function evolution(){
 return heading('Evolução')+`<div class="segments">${['Treinos','Peso (kg)','Bem-estar'].map(t=>`<button data-evo="${t}" aria-pressed="${t===evoTab}">${t}</button>`).join('')}</div>
 <div class="pills">${[7,30,90,0].map(n=>`<button data-range="${n}" aria-pressed="${n===rangeDays}">${n?n+' dias':'Tudo'}</button>`).join('')}</div>`+(evoTab==='Treinos'?evoWorkout():evoTab==='Bem-estar'?evoWellness():evoBody());
}
function historyPage(){
 if(editing)return heading('Editar sessão',esc(editing.day))+`<form id="edit-session">
 <article class="panel"><label>Data<input type="date" id="edit-date" required max="${localDate()}" value="${esc(editing.date)}"></label>
 <label>Esforço<select id="edit-feel"><option value="">Opcional</option>${opts(effortLabels,editing.feeling)}</select></label>
 <label>Notas<input id="edit-note" value="${esc(editing.note)}"></label></article>
 ${editing.items.map((x,i)=>`<article class="exercise"><h3>${esc(x.name)}</h3><div id="sets-${i}">${seriesFields(i,x,unitFor(x))}</div><label>Observação<input id="edit-item-${i}" value="${esc(x.note)}"></label></article>`).join('')}
 <button class="primary wide">Salvar alterações</button>${button('Cancelar','cancelEdit','secondary wide')}</form>`;
 const names=[...new Set(state.logs.map(l=>l.day))];
 if(!names.includes(historyDay))historyDay='';
 return heading('Histórico')+(state.logs.length?`<div class="searchbox">${icon('search')}<input id="history-search" aria-label="Pesquisar histórico" placeholder="Exercício, data ou anotação" value="${esc(historySearch)}"></div>
 <label>Ficha<select id="history-day"><option value="">Todas</option>${opts(names,historyDay)}</select></label><div id="log-results">${logResults()}</div>`:`<article class="panel empty"><span class="tileicon">${icon('history')}</span><h2>Sua primeira sessão</h2><p>Quando salvar o treino, você poderá rever e corrigir os registros aqui.</p>${button('Abrir treino','next','primary','arrow')}</article>`);
}
function logResults(){
 const matches=logsByDate().filter(({log:l})=>(!historyDay||l.day===historyDay)&&fold([l.day,l.note,l.date,longDate(l.date),...l.items.flatMap(x=>[x.name,x.note])].join(' ')).includes(fold(historySearch)));
 return '<small>'+matches.length+' '+(matches.length===1?'sessão':'sessões')+'</small>'+matches.map(({log:l,i})=>{
  const s=statsFor(l.items);
  return `<details class="panel history"><summary><span class="tileicon">${icon('train')}</span><span><b>${esc(l.day)} ${[0,1].includes(l.variant)?l.variant+1:''}</b>
  <small>${longDate(l.date)} · ${l.items.length} exercícios · ${s.sets} séries</small></span></summary>
  <p>${esc([l.duration?elapsedText(l.duration*1000):'',l.feeling,l.note].filter(Boolean).join(' · '))}</p>
  ${l.items.map(x=>`<div class="logline"><h4>${esc(x.name)}</h4><small>${esc(summarySets(x)||'Sem valores de série')}</small>${x.note?`<p>${esc(x.note)}</p>`:''}</div>`).join('')}
  <div class="row-title"><button class="secondary" data-editlog="${i}">Editar sessão</button><button class="textbutton danger" data-delete="${i}">Excluir sessão</button></div></details>`;
 }).join('');
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-point],button');if(!el)return;
 const a=el.dataset;
 if(a.editlog!==undefined){editIndex=+a.editlog;editing=copy(state.logs[editIndex]);render();scrollTo(0,0);return;}
 if(a.act==='cancelEdit'){editing=null;render();return;}
 if(a.evo!==undefined){evoTab=a.evo;if(page!=='Evolução'){pointIndex=-1;go('Evolução');return;}}
 else if(a.range!==undefined)rangeDays=+a.range;
 else if(a.metric)evoMetric=a.metric;
 else if(a.point!==undefined){pointIndex=+a.point;render();return;}
 else if(a.weight){
   const x=state.weights[a.weight];$('weight-date').value=a.weight;$('weight-value').value=fmt(x.kg);$('weight-note').value=x.note||'';$('weight-value').focus();return;
 }else if(a.checkin){wellDate=a.checkin;scrollTo(0,0);}
 else if(a.dropwell||a.dropweight){
  if(!confirm('Excluir este registro?'))return;
  commitChange(()=>{delete state[a.dropwell?'wellness':'weights'][a.dropwell||a.dropweight];});
 }else return;
 pointIndex=-1;render();
});
document.addEventListener('change',e=>{
 const el=e.target;
 if(el.id==='evo-exercise'){evoName=el.value;pointIndex=-1;evoMetric='kg';render();}
 if(el.id==='history-day'){historyDay=el.value;$('log-results').innerHTML=logResults();}
 if(el.id==='well-date'&&dateOK(el.value)&&el.value<=localDate()){wellDate=el.value;render();}
});
document.addEventListener('input',e=>{if(e.target.id==='history-search'){historySearch=e.target.value;$('log-results').innerHTML=logResults();}});
document.addEventListener('submit',e=>{
 const id=e.target.id;
 if(!['weight-form','well-form','edit-session'].includes(id))return;
 e.preventDefault();
 const key=$(id==='well-form'?'well-date':id==='weight-form'?'weight-date':'edit-date').value;
 if(!dateOK(key)||key>localDate())return toast('Use uma data válida até hoje.');
 if(id==='weight-form'){
  const raw=$('weight-value').value.trim().replace(',','.'),kg=Number(raw);
  if(!/^\d+(\.\d{1,2})?$/.test(raw)||!Number.isFinite(kg)||kg<=0)return toast('Confira o peso em kg. Use até duas casas decimais.');
  if(state.weights[key]&&!confirm('Atualizar o registro desta data?'))return;
  if(!commitChange(()=>state.weights[key]={kg,note:$('weight-note').value.trim()}))return;
 }else if(id==='well-form'){
  const x={sleep:$('sleep').value===''?null:Number($('sleep').value),energy:$('energy').value,feeling:$('feeling').value,note:$('well-note').value.trim()};
  if(!x.energy&&!x.feeling&&!x.note&&x.sleep===null)return toast('Preencha pelo menos um campo.');
  if(!commitChange(()=>state.wellness[key]=x))return;
 }else{
  let items;
  try{items=editing.items.map((x,i)=>cleanItem({...x,note:$('edit-item-'+i).value},x.name));}catch(err){return toast(err.message);}
  if(!commitChange(()=>state.logs[editIndex]={...editing,date:key,note:$('edit-note').value,feeling:$('edit-feel').value,items}))return;
  editing=null;day=nextPlan();
 }
 if(id!=='edit-session'&&!inWindow(key))rangeDays=0;
 pointIndex=-1;render();scrollTo(0,0);toast('Registro salvo.');
});
