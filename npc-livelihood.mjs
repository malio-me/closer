// Opt-in personal livelihood policies create candidates, never transactions.
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const uint=x=>Number.isSafeInteger(x)&&x>=0;
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const intent=t=>t.profession?.kind??t.goods?.kind;
export function validateLivelihood(s,a){
 const policy=s.actors[a].agency.livelihood;
 if(policy===undefined)return;
 if(!record(policy)||Object.keys(policy).some(k=>!['coinReserve','stock','opportunities'].includes(k))||
 !uint(policy.coinReserve)||!record(policy.stock)||!record(policy.opportunities)||!own(s.economy?.balances,a)||
 Object.entries(policy.stock).some(([k,v])=>!own(s.goods?.items,k)||!uint(v)||!v)||
 Object.entries(policy.opportunities).some(([k,v])=>!own(s.targets,k)||!['work','gather','buy','sell','craft'].includes(intent(s.targets[k]))||typeof v!=='string'||!v.trim()))throw Error('invalid livelihood policy');
 if(Object.keys(policy.stock).length&&!own(s.goods?.stocks,a))throw Error('livelihood inventory required');
}
export function livelihoodGoals(s,a){
 const actor=s.actors[a],n=actor.agency,p=n.livelihood;
 if(!p||!actor.living.health.hp)return [];
 const coins=s.economy.balances[a],stock=s.goods?.stocks[a]??{},wanted=k=>p.stock[k]??0,have=k=>stock[k]??0;
 const deficit=k=>Math.max(0,wanted(k)-have(k));
 // Known recipes create demand for inputs beyond protected reserves.
 const eligible=Object.entries(p.opportunities).filter(([id,fact])=>!s.targets[id].secret&&!s.targets[id].opportunity&&actor.knowledge.includes(fact));
 const required={...p.stock};
 for(const [id] of eligible){
  const x=s.targets[id].goods;if(x?.kind!=='craft'||!x.uses)continue;
  const r=s.goods.recipes[x.recipe];
  if(!Object.keys(r.outputs).some(k=>deficit(k)>0))continue;
  for(const k of new Set([...Object.keys(r.inputs),...Object.keys(r.tools)])){
   const count=Math.min(Number.MAX_SAFE_INTEGER,(r.inputs[k]??0)+Math.max(wanted(k),r.tools[k]??0));
   required[k]=Math.max(required[k]??0,count);
  }
 }
 const shortage=k=>Math.max(0,(required[k]??0)-have(k));
 // Earn enough for the cheapest known needed purchase while preserving
 // savings. Do not inspect remote sellers' stock or wealth.
 const prices=eligible.map(([id])=>s.targets[id].goods).filter(x=>x?.kind==='buy'&&x.uses&&shortage(x.item)>0).map(x=>x.price);
 const cashTarget=Math.min(Number.MAX_SAFE_INTEGER,p.coinReserve+(prices.length?Math.min(...prices):0)),cash=coins<cashTarget;
 const urgency=(missing,desired)=>Math.floor(30*missing/Math.max(1,desired));
 const out=[];
 for(const [targetId,knowledge] of Object.entries(p.opportunities)){
  const t=s.targets[targetId],k=intent(t);
  if(t.secret||t.opportunity||!actor.knowledge.includes(knowledge)||n.goals.some(g=>!g.done&&g.targetId===targetId&&g.intent===k))continue;
  let priority=0,motive='duty';
  if(k==='work'){
   const x=t.profession;
   if(!cash||!x.uses||x.wage<=x.fee||coins<x.fee)continue;
   priority=35+urgency(cashTarget-coins,cashTarget);motive='survival';
  }else{
   const x=t.goods;
   if(!x.uses)continue;
   if(k==='sell'){
    if(!cash||have(x.item)-wanted(x.item)<x.quantity)continue;
    priority=40+urgency(cashTarget-coins,cashTarget);motive='survival';
   }else if(k==='craft'){
    const r=s.goods.recipes[x.recipe];
    const missing=Object.keys(r.outputs).filter(k=>deficit(k)>0);
    if(!missing.length)continue;
    // Retain explicitly protected reserves, including reusable tools.
    if(Object.entries(r.inputs).some(([k,v])=>have(k)-v<wanted(k)))continue;
    priority=35+Math.max(...missing.map(k=>urgency(deficit(k),wanted(k))));
   }else{
    if(!shortage(x.item))continue;
    if(k==='buy'&&(coins<x.price||coins-x.price<p.coinReserve))continue;
    priority=(k==='gather'?25:15)+urgency(shortage(x.item),required[x.item]);
   }
  }
  out.push({id:targetId,source:'livelihood',targetId,intent:k,motive,priority,repeat:true,done:false});
 }
 return out;
}
