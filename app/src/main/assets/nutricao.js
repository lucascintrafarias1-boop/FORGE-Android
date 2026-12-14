let foodTab='Diário',planDate=localDate(),fastOnly=false,mealDraft=null;
const waterTotal=day=>(state.hydration[day]||[]).reduce((a,v)=>a+v.ml,0);
const dateControl=(id,date,max=true)=>`<div class="date-nav"><button data-shift="-1" aria-label="Dia anterior">${icon('back')}</button><input id="${id}" aria-label="Data" type="date" ${max?'max="'+localDate()+'"':''} value="${date}"><button data-shift="1" aria-label="Próximo dia" ${max&&date===localDate()?'disabled':''}>${icon('arrow')}</button></div>`;
const mealOptions=value=>refeicoes.map((n,i)=>`<option value="${i}" ${i===value?'selected':''}>${esc(n)}</option>`).join('');
const mealGroupsHTML=groups=>mealGroups.map((g,i)=>`<label class="tag"><input type="checkbox" name="meal-groups" value="${i}" ${groups?.includes(g)?'checked':''}><span>${esc(g)}</span></label>`).join('');
function food(){
 const count=state.shopping.filter(x=>!x.done).length;
 return heading('Nutrição')+`<div class="segments food-tabs">${['Diário','Planejar','Receitas','Compras'].map(t=>`<button data-foodtab="${t}" aria-pressed="${t===foodTab}">${t}${t==='Compras'&&count?' ('+count+')':''}</button>`).join('')}</div>`+
 ({'Diário':diary,'Planejar':foodPlan,'Receitas':cookbook,'Compras':groceries})[foodTab]();
}
function waterBlock(){
 const list=state.hydration[foodDate]||[];
 return `<article class="panel water"><div class="row-title"><div><div class="eyebrow">Água registrada</div><h2>${fmt(waterTotal(foodDate))} <small>ml</small></h2></div>${icon('water')}</div>
 <div class="segments compact">${[150,250,500].map(n=>`<button data-water="${n}">+ ${n} ml</button>`).join('')}</div>
 <details><summary>Outro volume e registros (${list.length})</summary><form class="inline-form" id="water-form"><input id="water-ml" type="number" inputmode="numeric" min="1" step="1" required aria-label="Água em ml" placeholder="ml"><button class="secondary">Adicionar</button></form>
 ${list.map((x,i)=>`<div class="row-title logline"><span>${esc(x.time)} · ${fmt(x.ml)} ml</span><button class="textbutton" data-dropwater="${i}">Remover</button></div>`).join('')}</details></article>`;
}
function drawIdea(){
 const [name,note]=ideias[mealType];
 $('idea').innerHTML=`<b>${esc(name)}</b><p>${esc(note)}</p>${button('Usar esta ideia','useIdea','textbutton','plus')}`;
}
function diary(){
 const entries=state.meals[foodDate]||[],m=mealDraft||entries[editMeal];
 const meals=entries.map((x,i)=>({...x,i})).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
 const plan=state.planner[foodDate]||[];
 const dates=Array.from({length:7},(_,i)=>offsetDay(foodDate,-i));
 const week=dates.flatMap(d=>state.meals[d]||[]);
 const groups=[...new Set(week.flatMap(x=>x.groups||[]))];
 const repeat=dates.slice(1).flatMap(d=>state.meals[d]||[]).filter((x,i,arr)=>arr.findIndex(y=>y.note===x.note)===i).slice(0,10);
 return dateControl('food-date',foodDate)+`<div id="water-block">${waterBlock()}</div>`+
 (plan.length?`<article class="panel"><div class="eyebrow">Planejado para este dia</div>${plan.map((x,i)=>planRow(x,i,true)).join('')}</article>`:'')+
 section('Refeições','<button class="textbutton" data-foodtab="Receitas">'+icon('book')+'Receitas</button>')+
 (meals.length?meals.map(x=>`<article class="panel meal"><div class="row-title"><div><small>${esc(x.time||'')}</small><h3>${esc(refeicoes[x.type])}</h3></div>
 <div><button class="icon-button" data-edit="${x.i}" aria-label="Editar refeição">${icon('edit')}</button><button class="icon-button" data-remove="${x.i}" aria-label="Excluir refeição">${icon('close')}</button></div></div>
 <p class="user-note">${esc(x.note)}</p>${x.groups?.length?`<small>${esc(x.groups.join(' · '))}</small>`:''}</article>`).join(''):'<p class="muted">Nenhuma refeição registrada nesta data.</p>')+
 `<article class="panel"><form id="meal-form"><h3>${editMeal>=0?'Editar refeição':'Registrar refeição'}</h3>
 <div class="two"><label>Refeição<select id="meal-type">${mealOptions(mealType)}</select></label><label>Horário<input type="time" id="meal-time" value="${esc(m?.time??localClock())}"></label></div>
 <label>O que você comeu?<textarea id="meal-note" required maxlength="1000" placeholder="Ex. arroz, feijão e legumes">${esc(m?.note)}</textarea></label>
 <details><summary>Grupos de alimentos</summary><div class="tags">${mealGroupsHTML(m?.groups)}</div></details>
 <details><summary>Ideias e refeições recentes</summary><div class="idea" id="idea"></div>
 ${repeat.map((x,i)=>`<button type="button" class="recent" data-recent="${i}" data-value="${esc(JSON.stringify(x))}">${icon('plus')}${esc(x.note)}</button>`).join('')}</details>
 <button class="primary wide" type="submit">${icon('check')}${editMeal>=0?'Salvar alteração':'Registrar refeição'}</button>${editMeal>=0?button('Cancelar','cancelMeal','textbutton'):''}</form></article>
 <article class="panel"><div class="eyebrow">Últimos 7 dias · até ${briefDate(foodDate)}</div><h2>Variedade nas refeições</h2>
 <p>${groups.length?esc(groups.join(' · ')):'Ao registrar refeições, marque os grupos de alimentos para rever suas escolhas.'}</p>
 <small>${week.length} registros · ${dates.filter(d=>state.meals[d]?.length).length} dias com anotações</small></article>`+foodGuides();
}
function foodGuides(){
 return section('Guia de nutrição')+`<details class="panel"><summary>Nutrientes e fontes alimentares</summary>
 ${alimentosRyota.map(([n,foods,d])=>`<div class="logline"><h3>${esc(n)}</h3><p>${esc(d)}</p><small>${esc(foods)}</small></div>`).join('')}</details>
 ${refFood.map(([n,d])=>`<details class="panel"><summary>${esc(n)}</summary><p>${esc(d)}</p></details>`).join('')}
 <details class="panel"><summary>Referências</summary><p>Ministério da Saúde, Guia Alimentar para a População Brasileira, 2ª edição, e Fascículo 5, Orientação alimentar da pessoa na adolescência. As receitas e os tempos de preparo são sugestões do Ryota.</p></details>`+bmiPanel();
}
function cookbook(){
 return `<article class="panel"><div class="row-title"><h2>Livro de receitas</h2><small>${recipes.length} opções</small></div>
 <label>Buscar por nome ou ingrediente<input type="search" id="recipe-query" value="${esc(recipeQuery)}" placeholder="Ex. lentilha, aveia, cuscuz"></label>
 <div class="two"><label>Refeição<select id="recipe-filter"><option value="">Todas</option>${opts([...new Set(recipes.map(r=>r.category))],foodFilter)}</select></label>
 <label>Preferência<select id="recipe-preference"><option value="">Todas</option>${opts(['Sem carne','Vegetal','Com carne'],foodPreference)}</select></label></div>
 <div class="tags"><label class="tag"><input type="checkbox" id="recipe-favorites" ${recipeFavoritesOnly?'checked':''}><span>Favoritas</span></label>
 <label class="tag"><input type="checkbox" id="fast-only" ${fastOnly?'checked':''}><span>Até 15 min</span></label></div>
 <p class="hint">Quantidades para cozinhar, ajustáveis à fome e ao número de pessoas. Confira rótulos e alergias. Tempos aproximados com os itens indicados já cozidos.</p></article>
 <div id="recipe-results"></div>`;
}
function ingredientsList(r,howMany){
 return r.ingredients.map(x=>`<div class="row-title ingredient"><span>${esc(x.title)}</span><b>${fmt(x.qty*howMany)} ${esc(x.unit)}</b></div>`).join('');
}
function drawRecipes(){
 const matches=recipes.filter(r=>fold([r.title,r.category,r.steps,...r.ingredients.map(x=>x.title)].join(' ')).includes(fold(recipeQuery))&&
 (!foodFilter||r.category===foodFilter)&&(!fastOnly||r.minutes<=15)&&(!recipeFavoritesOnly||state.favoriteRecipes.includes(r.title))&&
 (!foodPreference||r.pref===foodPreference||foodPreference==='Sem carne'&&r.pref==='Vegetal'));
 $('recipe-results').innerHTML='<small>'+matches.length+' opções encontradas</small>'+matches.map(r=>{
  const fav=state.favoriteRecipes.includes(r.title);
  return `<details class="recipe panel" data-recipe="${r.id}"><summary><span class="tileicon">${icon('food')}</span><span>${esc(r.title)}<small>${r.minutes} min · ${esc(r.pref)} · ${esc(r.category)}</small></span></summary>
  <div class="row-title"><label>Porções para preparar<select data-portions="${r.id}">${opts([1,2,3,4,5,6,7,8],1)}</select></label>
  <button class="textbutton" data-favorite-recipe="${esc(r.title)}" aria-pressed="${fav}">${fav?'Remover favorita':'Favoritar'}</button></div>
  <div id="ing-${r.id}">${ingredientsList(r,1)}</div>
  <h3>Preparo</h3><p>${esc(r.steps)}</p><small>${esc(r.groups.join(' · '))}</small>${recipeGuide(r)}
  <div class="two"><label>Data<input type="date" id="recipe-date-${r.id}" value="${planDate}"></label><label>Refeição<select id="recipe-type-${r.id}">${mealOptions(refeicoes.includes(r.category)?refeicoes.indexOf(r.category):2)}</select></label></div>
  <button class="primary wide" data-todiary="${r.id}">Usar no diário</button><div class="segments compact"><button data-toplan="${r.id}">Planejar</button><button data-tolist="${r.id}">+ Compras</button></div></details>`;
 }).join('')+(matches.length?'':'<p>Experimente outro termo ou remova um filtro.</p>');
}
function planRow(x,i,diaryView=false){
 const key=diaryView?foodDate:planDate;
 return `<div class="logline"><small>${esc(refeicoes[x.type])} ${esc(x.time)} ${x.portions?' · preparo para '+x.portions:''}</small><h3>${esc(x.note)}</h3>
 <div class="row-title">${key<=localDate()?`<button class="textbutton" data-logplan="${i}">Usar no diário</button>`:''}
 ${!diaryView?`<button class="textbutton danger" data-unplan="${i}">Remover</button>`:''}</div></div>`;
}
function foodPlan(){
 const week=weekOf(planDate),rows=state.planner[planDate]||[];
 const total=week.flatMap(d=>state.planner[d]||[]).filter(x=>x.recipe).length;
 return dateControl('plan-date',planDate,false)+`<div class="week weekpick">${week.map((d,i)=>`<button data-pickday="${d}" aria-pressed="${d===planDate}"><small>${['S','T','Q','Q','S','S','D'][i]}</small><b>${d.slice(-2)}</b>${state.planner[d]?.length?'•':' '}</button>`).join('')}</div>
 ${section('Cardápio',dateLabel(planDate,{weekday:'long',day:'2-digit',month:'short'}))}
 <article class="panel">${rows.length?rows.map((x,i)=>planRow(x,i)).join(''):'<p>Escolha uma receita ou anote o que pretende preparar.</p>'}
 <button class="primary wide" data-foodtab="Receitas">${icon('book')}Escolher receita</button>
 <details><summary>Adicionar refeição livre</summary><form id="plan-form"><div class="two"><label>Refeição<select id="plan-type">${mealOptions(1)}</select></label><label>Horário<input type="time" id="plan-time"></label></div>
 <label>O que vai preparar?<input id="plan-note" maxlength="400" required></label><button class="secondary wide">Adicionar ao dia</button></form></details>
 ${rows.length?button('Copiar para amanhã','copyDay','textbutton'):''}</article>
 <article class="panel"><h3>Compras da semana</h3><p>${briefDate(week[0])} a ${briefDate(week[6])} · ${total} receitas com ingredientes. Adicione os itens das refeições livres manualmente.</p>
 <button class="secondary wide" data-act="weekShop" ${total?'':'disabled'}>Somar ingredientes à lista</button></article>`;
}
function groceries(){
 const rows=state.shopping.map((x,i)=>({...x,i})).sort((a,b)=>Number(a.done)-Number(b.done)||a.title.localeCompare(b.title,'pt-BR'));
 return `${section('Lista de compras','<small>'+rows.filter(x=>x.done).length+' de '+rows.length+'</small>')}
 <article class="panel"><form class="inline-form" id="shopping-form"><input aria-label="Novo item" id="shopping-input" required maxlength="140" placeholder="Ex. 2 maços de couve"><button class="secondary" aria-label="Adicionar item">${icon('plus')}</button></form>
 ${rows.map(x=>`<div class="row-title logline"><label class="checkrow"><input type="checkbox" data-bought="${x.i}" ${x.done?'checked':''}><span>${esc(x.title)}<small>${x.unit||x.qty!==1?fmt(x.qty)+' '+esc(x.unit):''}</small></span></label>
 <button class="icon-button" data-delshop="${x.i}" aria-label="Remover ${esc(x.title)}">${icon('close')}</button></div>`).join('')||'<p>Adicione itens aqui ou envie os ingredientes de uma receita.</p>'}
 ${rows.some(x=>x.done)?button('Limpar itens comprados','clearShopping','textbutton'):''}</article>
 <p class="hint">A lista soma quantidades do mesmo ingrediente. Os pesos de alimentos cozidos são os da receita pronta.</p><button class="secondary wide" data-foodtab="Planejar">Ver planejamento</button>`;
}
function addRecipe(r,n){
 for(const x of r.ingredients){
   const old=state.shopping.find(y=>y.title===x.title&&y.unit===x.unit&&!y.done);
   if(old)old.qty+=x.qty*n;
   else state.shopping.push({title:x.title,unit:x.unit,qty:x.qty*n,done:false});
 }
}
function currentMeal(){
 return {type:mealType,note:$('meal-note').value.trim(),time:$('meal-time').value,groups:[...document.querySelectorAll('[name=meal-groups]:checked')].map(x=>mealGroups[+x.value])};
}
function openMeal(d,x,index=-1){
 if(d>localDate())return toast('Para uma data futura, use Planejar.');
 foodDate=d;foodTab='Diário';editMeal=index;mealType=x.type;mealDraft={...x,time:x.time||localClock()};render();$('meal-form').scrollIntoView({block:'start'});
}
function switchDate(d){
 if(!dateOK(d))return;
 if(foodTab==='Diário'){
  if(d>localDate()){if($('food-date'))$('food-date').value=foodDate;return toast('Escolha uma data até hoje.');}
  foodDate=d;editMeal=-1;mealDraft=null;
 }
 planDate=d;render();
}
function updateWater(change){
 const open=$('water-block').querySelector('details').open;
 if(!commitChange(change))return;
 $('water-block').innerHTML=waterBlock();$('water-block').querySelector('details').open=open;
}
function addWater(ml){
 if(!Number.isSafeInteger(ml)||ml<1)return toast('Informe o volume em ml.');
 updateWater(()=>{(state.hydration[foodDate]||=[]).push({time:localClock(),ml});});
}
function foodClick(a){
 if(a.foodtab){
  if(foodTab==='Diário'&&$('meal-note'))mealDraft=currentMeal();
  foodTab=a.foodtab;render();scrollTo(0,0);return;
 }
 if(a.water)return addWater(+a.water);
 if(a.dropwater!==undefined)return updateWater(()=>state.hydration[foodDate].splice(+a.dropwater,1));
 if(a.shift)return switchDate(offsetDay(foodTab==='Diário'?foodDate:planDate,+a.shift));
 if(a.pickday)return switchDate(a.pickday);
 if(a.edit!==undefined)return openMeal(foodDate,state.meals[foodDate][+a.edit],+a.edit);
 if(a.remove!==undefined&&confirm('Excluir esta refeição?')){
  state.meals[foodDate].splice(+a.remove,1);editMeal=-1;mealDraft=null;save();render();
 }
 if(a.recent!==undefined){openMeal(foodDate,JSON.parse(a.value),editMeal);return;}
 if(a.act==='cancelMeal'){mealDraft=null;editMeal=-1;render();}
 if(a.act==='useIdea'){$('meal-note').value=[$('meal-note').value.trim(),ideias[mealType][0]].filter(Boolean).join(' · ').slice(0,1000);$('meal-note').focus();}
 if(a.logplan!==undefined){
  const d=foodTab==='Diário'?foodDate:planDate,x=state.planner[d][a.logplan];
  return openMeal(d,{...x,groups:recipes.find(r=>r.title===x.recipe)?.groups||[]});
 }
 const id=a.toplan??a.todiary??a.tolist;
 if(id!==undefined){
  const r=recipes[id],d=$('recipe-date-'+id).value,n=+document.querySelector('[data-portions="'+id+'"]').value;
  const item={type:+$('recipe-type-'+id).value,note:r.title,recipe:r.title,portions:n};
  if(a.tolist!==undefined){if(commitChange(()=>addRecipe(r,n))){toast('Ingredientes somados à lista.');updateBadge();}return;}
  if(!dateOK(d))return toast('Escolha uma data.');
  if(a.todiary!==undefined)return openMeal(d,{...item,groups:r.groups});
  if(commitChange(()=>{(state.planner[d]||=[]).push(item);})){planDate=d;toast('Receita planejada para '+briefDate(d)+'.');}return;
 }
 if(a.unplan!==undefined){state.planner[planDate].splice(+a.unplan,1);save();render();}
 if(a.act==='copyDay'){
  const d=offsetDay(planDate,1);
  if(commitChange(()=>{(state.planner[d]||=[]).push(...copy(state.planner[planDate]));})){planDate=d;render();toast('Refeições copiadas.');}
 }
 if(a.act==='weekShop'&&confirm('Somar os ingredientes desta semana aos itens pendentes? Repetir esta ação soma tudo novamente.')){
  if(commitChange(()=>{for(const x of weekOf(planDate).flatMap(d=>state.planner[d]||[])){const r=recipes.find(r=>r.title===x.recipe);if(r)addRecipe(r,x.portions||1);}})){foodTab='Compras';render();scrollTo(0,0);}
 }
 if(a.delshop!==undefined){state.shopping.splice(+a.delshop,1);save();render();}
 if(a.act==='clearShopping'&&confirm('Excluir da lista os itens marcados?')){state.shopping=state.shopping.filter(x=>!x.done);save();render();}
}
function updateBadge(){
 const n=state.shopping.filter(x=>!x.done).length;
 document.querySelector('[data-foodtab="Compras"]').textContent='Compras'+(n?' ('+n+')':'');
}
document.addEventListener('click',e=>{const el=e.target.closest('button');if(el&&page==='Nutrição')foodClick(el.dataset);});
document.addEventListener('change',e=>{
 const el=e.target,a=el.dataset;
 if(a.portions!==undefined)$('ing-'+a.portions).innerHTML=ingredientsList(recipes[a.portions],+el.value);
 if(el.id==='fast-only'){fastOnly=el.checked;drawRecipes();}
 if(el.id==='food-date'||el.id==='plan-date')switchDate(el.value);
 if(a.bought!==undefined){state.shopping[a.bought].done=el.checked;save();render();}
});
document.addEventListener('submit',e=>{
 const id=e.target.id;
 if(!['meal-form','water-form','plan-form','shopping-form'].includes(id))return;
 e.preventDefault();
 if(id==='water-form')return addWater(+$('water-ml').value);
 if(id==='meal-form'){
  const x=currentMeal();if(!x.note)return toast('Descreva a refeição.');
  if(!commitChange(()=>{const entries=state.meals[foodDate]||=[];if(editMeal>=0)entries[editMeal]=x;else entries.push(x);}))return;
  editMeal=-1;mealDraft=null;toast('Refeição salva.');
 }else if(id==='plan-form'){
  const note=$('plan-note').value.trim();if(!note)return toast('Descreva o que vai preparar.');
  if(!commitChange(()=>{(state.planner[planDate]||=[]).push({type:+$('plan-type').value,note,time:$('plan-time').value});}))return;
 }else{
  const title=$('shopping-input').value.trim();if(!title)return;
  if(!commitChange(()=>{state.shopping.push({title,unit:'',qty:1,done:false});}))return;
 }
 render();
});
