const STORE = 'ryota-v7';
const copy = value => JSON.parse(JSON.stringify(value));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const textValue = value => typeof value === 'string' ? value : '';
function localDate(d = new Date()) {
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
}
function dateOK(key) {
  return typeof key === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(key) && localDate(new Date(key + 'T12:00:00')) === key;
}
function fresh() {
  return { version:9, name:'', notes:'', plan:copy(pplPadrao), customPlan:null, savedPlans:[], favoriteExercises:[], favoriteRecipes:[], logs:[], draft:{}, routine:{}, meals:{}, timerEnd:0, sessions:{}, hydration:{}, weights:{}, wellness:{}, planner:{}, shopping:[] };
}
function normalize(raw, legacy) {
  if (!object(raw) || !Array.isArray(raw.plan) || !raw.plan.length ||
      !raw.plan.every(p => Array.isArray(p) && p.length > 1 && p.every(x => typeof x === 'string' && x.trim())) ||
      !Array.isArray(raw.logs) || !raw.logs.every(l => object(l) && Array.isArray(l.items) &&
        l.items.every(x => object(x) && typeof x.name === 'string'))) throw Error('Estrutura inválida');
  const s = fresh();
  s.plan = copy(raw.plan);
  if (Array.isArray(raw.customPlan) && raw.customPlan.length && raw.customPlan.every(p => Array.isArray(p) && p.length > 1 && p.every(x => typeof x === 'string' && x.trim()))) s.customPlan = copy(raw.customPlan);
  const strings = v => Array.isArray(v) ? Array.from(new Set(v.filter(x=>typeof x==='string'))).slice(0,500) : [];
  s.favoriteExercises=strings(raw.favoriteExercises);
  s.favoriteRecipes=strings(raw.favoriteRecipes);
  s.savedPlans=Array.isArray(raw.savedPlans)?raw.savedPlans.filter(x=>object(x)&&typeof x.name==='string'&&Array.isArray(x.plan)&&x.plan.length&&x.plan.every(p=>Array.isArray(p)&&p.length>1&&p.every(y=>typeof y==='string'&&y.trim()))).slice(0,30).map(copy):[];
  s.logs = copy(raw.logs);
  s.name = textValue(raw.name);
  s.notes = textValue(raw.notes);
  s.draft = object(raw.draft) ? copy(raw.draft) : {};
  for (const [i, draft] of Object.entries(s.draft)) {
    if (!/^\d+$/.test(i) || !s.plan[i] || !object(draft)) throw Error('Rascunho inválido');
    for (const [k, entry] of Object.entries(draft)) {
      if (k === 'date') { if (entry !== '' && !dateOK(entry)) throw Error('Data inválida'); }
      else if (!/^\d+$/.test(k) || !object(entry)) throw Error('Série inválida');
    }
  }
  s.routine = object(raw.routine) ? copy(raw.routine) : {};
  for (const [key, checks] of Object.entries(s.routine)) {
    if (!dateOK(key) || !(object(checks) || Array.isArray(checks))) throw Error('Rotina inválida');
  }
  s.meals = object(raw.meals) ? copy(raw.meals) : {};
  for (const day of Object.keys(s.meals)) {
    if (!dateOK(day) || !Array.isArray(s.meals[day]) || !s.meals[day].every(m => object(m) &&
        Number.isInteger(m.type) && refeicoes[m.type] && typeof m.note === 'string')) throw Error('Refeição inválida');
  }
  s.timerEnd = Number.isFinite(raw.timerEnd) ? raw.timerEnd : 0;
  if ((legacy && anteriores.some(plan => same(plan,s.plan)) || Number(raw.version||0)<8 && same(s.plan,fichas)) && !Object.keys(s.draft).length) s.plan = copy(pplPadrao);
  validateAdditions(s,raw);
  if (Number(raw.version||0)<9 && same(s.plan,ppl82) && !Object.keys(s.draft).length) s.plan=copy(pplPadrao);
  atualizarFichas90(s);
  return s;
}
// Um rascunho da versão anterior usa índices de exercícios. Reassocie pelo nome
// da variação em andamento para que a carga não passe a outro movimento.
function atualizarFichas90(s){
  const original=planos90.findIndex(plan=>same(plan,s.plan));
  if(original<0)return;
  const model=modelosTreino[original<2?0:original-1];
  const draft={};
  for(const [i,old] of Object.entries(s.draft)){
    const second=original===1||(original===0&&s.sessions[i]?.variant===1);
    const before=(second?planos90[1]:s.plan)[i];
    const after=(second?pplAlternado:model.plan)[i];
    const mapped={};
    for(const [key,value] of Object.entries(old)){
      if(key==='date'){mapped.date=value;continue;}
      const name=value.swap||before[+key+1];
      let index=after.indexOf(name)-1;
      const entry=copy(value);
      if(index>=0)delete entry.swap;
      else{
        index=after.indexOf(before[+key+1])-1;
        if(!entry.swap||index<0)return;
      }
      if(mapped[index])return;
      mapped[index]=entry;
    }
    draft[i]=mapped;
  }
  s.draft=draft;
  if(original===1)s.plan.forEach((_,i)=>{s.sessions[i]={...s.sessions[i],variant:1};});
  s.plan=copy(model.plan);
}
let recovery = false;
function loadState() {
  for (const key of [STORE,'forge-v5','forge-v4','forge-v1']) {
    try {
      const value = localStorage.getItem(key);
      if (!value) continue;
      const data = JSON.parse(value);
      if (key === 'forge-v4' || key === 'forge-v1') {
        if (!Array.isArray(data.plan)) data.plan = copy(pplPadrao);
        if (!Array.isArray(data.logs)) data.logs = [];
      }
      return normalize(data, key !== STORE);
    } catch (e) { recovery = true; }
  }
  return fresh();
}
let state = loadState();
function save() {
  try { localStorage.setItem(STORE, JSON.stringify(state)); return true; }
  catch (e) { alert('Armazenamento indisponível. Exporte seu backup nos Ajustes antes de fechar o app.'); return false; }
}
function activeModel(plan = state.plan) {
  return modelosTreino.find(model => same(plan,model.plan));
}
function planName(i) {
  const model = activeModel();
  if (model) return (model.names || nomesPPL)[i];
  return fichas[i] && same(state.plan[i],fichas[i]) ? nomesFichas[i] : 'Ficha personalizada';
}
function hasSession(i) {
  const meta=state.sessions[i]||{};
  return !!(meta.started||meta.elapsed||meta.note||meta.feeling||state.draft[i]&&Object.keys(state.draft[i]).length);
}
function nextPlan() {
  const paused = state.plan.findIndex((p,i) => hasSession(i));
  if (paused >= 0) return paused;
  const latest = state.logs.slice().sort((a,b) => String(b.date).localeCompare(String(a.date)))[0];
  const i = latest ? state.plan.findIndex(p => p[0] === latest.day) : -1;
  return (i + 1) % state.plan.length;
}
