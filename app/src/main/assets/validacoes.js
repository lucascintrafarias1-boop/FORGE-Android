// Os registros são privados. O arquivo de transferência inclui só dados, nunca links para arquivos pessoais.
const localClock = () => new Date().toTimeString().slice(0,5);
function offsetDay(key,offset) {
  const d=new Date(key+'T12:00:00');
  d.setDate(d.getDate()+offset);
  return localDate(d);
}
function weekOf(key){
  const dow=new Date(key+'T12:00:00').getDay();
  return Array.from({length:7},(_,i)=>offsetDay(key,i-(dow+6)%7));
}
function validateAdditions(s,raw) {
  const check = ok=>{if(!ok)throw Error('Registro incompatível');};
  const str = v=>typeof v==='string';
  const optional = v=>v==null||str(v);
  const time = v=>!v||/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
  const positive = v=>Number.isFinite(v)&&v>0;
  const series = v=>v==null || (Array.isArray(v)&&v.every(x=>object(x)&&
    [x.kg,x.r].every(y=>y==null||str(y)||Number.isFinite(y))));
  for(const d of Object.values(s.draft)) for(const [k,x] of Object.entries(d)) {
    if(k!=='date')check(series(x.sets)&&optional(x.swap));
  }
  for(const l of s.logs)check(l.items.every(x=>series(x.sets)));
  for(const day of Object.values(s.meals)) for(const x of day)check(time(x.time)&&(!x.groups||Array.isArray(x.groups)&&x.groups.every(str)));
  const schema={
    hydration:a=>Array.isArray(a)&&a.every(x=>object(x)&&positive(x.ml)&&time(x.time)),
    weights:x=>object(x)&&positive(x.kg)&&optional(x.note),
    wellness:x=>object(x)&&(x.sleep==null||Number.isFinite(x.sleep)&&x.sleep>=0&&x.sleep<=24)&&optional(x.energy)&&optional(x.feeling)&&optional(x.note),
    planner:a=>Array.isArray(a)&&a.every(x=>object(x)&&str(x.note)&&Number.isInteger(x.type)&&refeicoes[x.type]&&
        optional(x.recipe)&&(!x.portions||Number.isSafeInteger(x.portions)&&x.portions>0)&&time(x.time))
  };
  for(const [name,valid] of Object.entries(schema)){
    if(raw[name]==null)continue;
    check(object(raw[name]));
    for(const [date,entry] of Object.entries(raw[name]))check(dateOK(date)&&valid(entry));
    s[name]=copy(raw[name]);
  }
  if(raw.shopping!=null){
    check(Array.isArray(raw.shopping)&&raw.shopping.every(x=>object(x)&&str(x.title)&&str(x.unit)&&positive(x.qty)&&typeof x.done==='boolean'));
    s.shopping=copy(raw.shopping);
  }
  if(raw.sessions!=null){
    check(object(raw.sessions));
    for(const [i,d] of Object.entries(raw.sessions)){
      check(/^\d+$/.test(i)&&s.plan[i]&&object(d)&&[0,1,undefined].includes(d.variant)&&optional(d.note)&&
        optional(d.feeling)&&[d.started,d.elapsed].every(x=>x==null||Number.isFinite(x)&&x>=0));
    }
    s.sessions=copy(raw.sessions);
  }
}
function commitChange(change){
  const before=copy(state);
  change();
  if(save())return true;
  state=before;return false;
}
