// Regional justice uses successful actions, not narration or assumed guilt.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death;
const officer=(s,a,o,permission)=>live(s,a)&&s.organisations[o]?.roles[s.organisations[o].members[a]?.role]?.permissions.includes(permission);
export function registerJustice(s,inputs){
 for(const k of ['justiceLaws','justiceActions'])for(const [i,v] of Object.entries(inputs[k]??{})){const m=s[k]??={};if(!id(i)||own(m,i)||k==='justiceActions'&&(s.targets[i]?.progress!==0||s.targets[i]?.goods&&s.targets[i].goods.uses!==1||s.targets[i]?.context&&s.targets[i].context.uses!==1))throw Error('invalid justice registration');m[i]=structuredClone(v);}
}
export function validateJustice(s){
 for(const k of ['justiceLaws','justiceActions','justiceCases'])if(own(s,k)&&!rec(s[k]))throw Error('invalid justice registry');
 for(const [i,l] of Object.entries(s.justiceLaws??{}))if(!id(i)||!only(l,['jurisdiction','location','fact','fine'])||!own(s.organisations,l.jurisdiction)||!own(s.economy?.balances,l.jurisdiction)||!id(l.location)||s.world?.facts[l.fact]?.entityId!==l.jurisdiction||!int(l.fine,1,1000000))throw Error('invalid justice law');
 for(const [i,a] of Object.entries(s.justiceActions??{})){
  const t=s.targets[i],l=s.justiceLaws?.[a?.law];if(!t||!l||t.location!==l.location||!only(a,['law','kind','offense','lead'])||!['offense','investigate','adjudicate','pay'].includes(a.kind))throw Error('invalid justice action');
  if(a.kind==='offense'){if(!['buy','sell'].includes(t.goods?.kind)||own(a,'offense')||t.goods.uses>1||t.goods.institution||t.goods.price<=0||own(a,'lead')&&(!id(a.lead)||s.world?.facts[a.lead]?.entityId!==l.jurisdiction))throw Error('invalid justice offense');}
  else if(!t.context||own(a,'lead')||!t.context.requiresKnowledge.includes(l.fact)||(t.context.sharedJustice===true?own(a,'offense')||t.context.uses!==1: s.justiceActions[a.offense]?.kind!=='offense'||s.justiceActions[a.offense]?.law!==a.law))throw Error('invalid justice procedure');
 }
 for(const [i,c] of Object.entries(s.justiceCases??{})){
  const a=s.justiceActions?.[i],l=s.justiceLaws?.[a?.law];if(a?.kind!=='offense'||!l||!only(c,['suspect','revision','time','status','receipt','investigator','investigatedAt','judge','judgedAt','paidAt'])||!own(s.actors,c.suspect)||!int(c.revision,1,s.revision)||!int(c.time,0,s.time)||!['uninvestigated','investigated','assessed','paid'].includes(c.status)||s.targets[i].goods.uses!==0)throw Error('invalid justice case');
  const receipt=s.history?.[c.receipt]?.result;if(!id(c.receipt)||receipt?.revision!==c.revision||receipt.success!==true||receipt.justice?.caseId!==i||receipt.justice?.suspect!==c.suspect||receipt.justice?.kind!=='offense'||receipt.inventory?.kind!==s.targets[i].goods.kind)throw Error('invalid offense receipt');
  if(c.status==='uninvestigated'){if(Object.keys(c).length!==5)throw Error('invalid undiscovered case');continue;}
  if(!own(s.actors,c.investigator)||c.investigator===c.suspect||!int(c.investigatedAt,c.revision+1,s.revision))throw Error('invalid investigation');
  if(c.status==='investigated'){if(Object.keys(c).length!==7)throw Error('invalid investigation state');continue;}
  if(!own(s.actors,c.judge)||[c.suspect,c.investigator].includes(c.judge)||!int(c.judgedAt,c.investigatedAt+1,s.revision))throw Error('invalid independent judgment');
  if(c.status==='assessed'?own(c,'paidAt'):!int(c.paidAt,c.judgedAt+1,s.revision))throw Error('invalid fine settlement');
 }
}
const caseKey=(s,q,a)=>s.targets[q.targetId].context?.sharedJustice===true?q.inputs?.justiceCase:a.offense;
export function prepareJustice(s,q){
 const a=s.justiceActions?.[q.targetId],shared=s.targets[q.targetId]?.context?.sharedJustice===true,bad={reason:'justice-capability'};
 if(q.inputs?.justiceCase!==undefined&&!shared)return bad;
 if(!a||a.kind==='offense')return shared?bad:null;
 const key=caseKey(s,q,a),offense=s.justiceActions?.[key],l=s.justiceLaws[a.law],c=s.justiceCases?.[key],who=q.actorId;
 if(!id(key)||offense?.kind!=='offense'||offense.law!==a.law||!c||!s.actors[who].knowledge.includes(l.fact)||q.intent!=='attempt')return bad;
 if(a.kind==='investigate')return c.status==='uninvestigated'&&who!==c.suspect&&officer(s,who,l.jurisdiction,'command')&&(!shared||offense.lead&&s.actors[who].knowledge.includes(offense.lead))?null:bad;
 if(a.kind==='adjudicate')return c.status==='investigated'&&![c.suspect,c.investigator].includes(who)&&officer(s,who,l.jurisdiction,'appoint')?null:bad;
 if(c.status!=='assessed'||who!==c.suspect)return bad;
 const b=s.economy.balances;return (b[who]??0)>=l.fine&&Number.isSafeInteger(b[l.jurisdiction]+l.fine)?null:{reason:'justice-funds'};
}
export function applyJustice(s,q,result){
 const a=s.justiceActions?.[q.targetId];if(!a||!result.success)return;
 const l=s.justiceLaws[a.law],who=q.actorId;
 if(a.kind==='offense'){if(result.inventory?.kind!==s.targets[q.targetId].goods.kind)return;(s.justiceCases??={})[q.targetId]={suspect:who,revision:s.revision,time:s.time,status:'uninvestigated',receipt:q.requestId};return {kind:'offense',law:a.law,caseId:q.targetId,suspect:who,status:'uninvestigated'};}
 const key=caseKey(s,q,a),c=s.justiceCases[key];
 if(a.kind==='investigate'){c.status='investigated';c.investigator=who;c.investigatedAt=s.revision;}
 if(a.kind==='adjudicate'){c.status='assessed';c.judge=who;c.judgedAt=s.revision;}
 if(a.kind==='pay'){s.economy.balances[who]-=l.fine;s.economy.balances[l.jurisdiction]+=l.fine;c.status='paid';c.paidAt=s.revision;}
 return {kind:a.kind,caseId:key,status:c.status,...(['adjudicate','pay'].includes(a.kind)?{fine:l.fine}:{})};
}
export function justiceView(s,who){
 const cases=Object.entries(s.justiceCases??{}).flatMap(([key,c])=>{const l=s.justiceLaws[s.justiceActions[key].law],official=officer(s,who,l.jurisdiction,'command')||officer(s,who,l.jurisdiction,'appoint');if(c.suspect!==who&&(!official||c.status==='uninvestigated'))return [];return [{id:key,law:s.justiceActions[key].law,suspect:c.suspect,status:c.status,...(['assessed','paid'].includes(c.status)?{fine:l.fine}:{})}];});
 return cases.length?{justiceCases:cases}:{};
}

// Shared local court procedures are reusable across disclosed cases under the
// same law. Readiness is rechecked by the ordinary action planner at execution.
export function justiceOptions(s,who,ready=()=>true){
 const actor=s.actors[who];if(!actor?.living?.health.hp)return [];
 const options=[];
 for(const [targetId,p] of Object.entries(s.justiceActions??{})){
  const t=s.targets[targetId],ctx=t.context;
  if(!ctx?.sharedJustice||t.location!==actor.location||!ctx.requiresKnowledge.every(k=>actor.knowledge.includes(k)))continue;
  for(const caseId of Object.keys(s.justiceCases??{})){
   const q={actorId:who,targetId,intent:'attempt',inputs:{justiceCase:caseId}};
   if(prepareJustice(s,q)||!ready(q))continue;
   options.push({targetId,intent:q.intent,inputs:q.inputs,kind:p.kind,description:ctx.description,seconds:ctx.seconds});
  }
 }
 return options;
}
export function justiceGoals(s,who){
 const actor=s.actors[who],p=actor.agency?.personality;
 if(!p)return [];
 // Voluntary debt settlement competes with the offender's own livelihood
 // plans as a personal interest, not an institutional duty. Preserve the
 // disposition gate and the existing planner's actual affordability check.
 return justiceOptions(s,who).filter(x=>x.kind==='pay'?p.caution+p.diligence>=100:p.diligence>=60).map(x=>({id:x.targetId+'-'+x.inputs.justiceCase,source:'justice',targetId:x.targetId,inputs:x.inputs,intent:x.intent,motive:x.kind==='pay'?'growth':'duty',priority:x.kind==='pay'?100:95,repeat:true,done:false}));
}
