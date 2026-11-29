// Independent creature jurisdiction. Permission is a personal, expiring
// social result, not ownership, taming, or possession of a public fact.
import {scopeContains} from './world-scope.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
const hostile=(s,a,visitor,since=0)=>s.actors[a].agency.memory.some(m=>m.actorId===visitor&&m.revision>since&&['attacked-hit','attacked-miss'].includes(m.outcome));
const live=(s,a)=>s.actors[a]?.living?.health.hp>0&&!s.lifecycles?.[a]?.death;
export function registerCreatureTerritories(s,inputs){
 for(const [a,p] of Object.entries(inputs.creatureTerritories??{})){const d=s.creatureTerritories??={};if(!id(a)||own(d,a))throw Error('invalid territory registration');d[a]=structuredClone(p);}
}
export function validateCreatureTerritories(s){
 for(const k of ['creatureTerritories','creaturePassages','creatureBreaths'])if(own(s,k)&&!rec(s[k]))throw Error('invalid creature territory registry');
 for(const [a,p] of Object.entries(s.creatureTerritories??{})){
  const x=s.actors[a],social=s.targets[p?.request]?.social,breath=s.targets[p?.breath];
  if(!id(a)||!only(p,['location','warning','permission','request','breath','grace','duration','recovery'])||x?.wildlife?.species!=='species-auroral-dragon'||!x.wildlife.anatomy.includes('breath-organ')||!scopeContains(s,x.wildlife.region,p.location)||!own(s.world?.facts,p.warning)||!own(s.world?.facts,p.permission)||!x.knowledge.includes(p.permission)||!x.agency.shareable.includes(p.permission)||social?.npc!==a||social.kind!=='request-knowledge'||social.topic!==p.permission||s.targets[p.request].location!==p.location||!int(p.grace,60,3600)||!int(p.duration,600,86400)||!int(p.recovery,30,3600)||breath?.context?.actorId!==a||breath.location!==p.location||breath.context.cost<8||breath.combat?.kind!=='strike'||breath.combat.damageKind!=='magical'||!breath.combat.requires?.includes('breath-organ')||!breath.combat.repeatable)throw Error('invalid creature territory');
 }
 for(const [a,visitors] of Object.entries(s.creaturePassages??{})){
  const p=s.creatureTerritories?.[a];if(!p||!rec(visitors))throw Error('invalid creature passage');
  for(const [who,x] of Object.entries(visitors)){
   const result=s.history?.[x?.receipt]?.result;
   if(!own(s.actors,who)||a===who||!only(x,['receipt','revision','until','grantedAt'])||!id(x.receipt)||!int(x.revision,1,s.revision)||!int(x.grantedAt,0,s.time)||x.until!==x.grantedAt+p.duration||!int(x.until,1,Number.MAX_SAFE_INTEGER)||result?.revision!==x.revision||result.social?.outcome!=='shared'||result.social.npcId!==a||result.social.topic!==p.permission||result.creaturePassage?.visitor!==who||result.creaturePassage?.until!==x.until)throw Error('invalid creature passage receipt');
  }
 }
 for(const [a,x] of Object.entries(s.creatureBreaths??{})){const p=s.creatureTerritories?.[a],result=s.history?.[x?.receipt]?.result;if(!p||!only(x,['receipt','at','readyAt'])||!id(x.receipt)||!int(x.at,0,s.time)||x.readyAt!==x.at+p.recovery||!int(x.readyAt,1,Number.MAX_SAFE_INTEGER)||result?.naturalAttack?.actor!==a||result.naturalAttack.readyAt!==x.readyAt||result.combat?.kind!=='strike')throw Error('invalid breath receipt');}
}
export function passageActive(s,a,visitor){const x=s.creaturePassages?.[a]?.[visitor];return !!x&&live(s,a)&&s.time<x.until&&!hostile(s,a,visitor,x.revision);}
export function territoryConsent(s,q,npcId){
 const p=s.creatureTerritories?.[npcId];if(!p||p.request!==q.targetId)return null;
 const n=s.actors[npcId].agency,r=n.relationships[q.actorId],disposition=(r?.trust??0)-(r?.resentment??0);
 const welcomed=n.memory.some(m=>m.actorId===q.actorId&&m.outcome==='welcomed');
 return {allowed:welcomed&&!hostile(s,npcId,q.actorId)&&disposition>=0&&n.personality.caution<=80&&s.actors[q.actorId].knowledge.includes(p.warning)&&s.time<=Number.MAX_SAFE_INTEGER-s.targets[q.targetId].social.seconds-p.duration};
}
function arrival(s,who,loc){return Object.values(s.history).filter(h=>h.result.departure?.actorId===who&&h.result.movement?.to===loc).map(h=>h.result.departure.time).reduce((m,t)=>Math.max(m,t),-1);}
export function prepareCreatureTerritory(s,q,t){
 const p=s.creatureTerritories?.[q.actorId];if(!p||t.combat?.kind!=='strike')return null;
 if(t.location!==p.location)return {reason:'creature-territory'};
 const who=t.combat.opponent;if(!hostile(s,q.actorId,who)){
  if(passageActive(s,q.actorId,who))return {reason:'creature-safe-conduct'};
  const at=arrival(s,who,p.location);if(at<0||s.time-at<p.grace)return {reason:'creature-warning-period'};
 }
 if(q.targetId===p.breath&&(s.creatureBreaths?.[q.actorId]?.readyAt??0)>s.time)return {reason:'natural-recovery'};
 if(q.targetId===p.breath&&s.time>Number.MAX_SAFE_INTEGER-t.context.seconds-p.recovery)return {reason:'overflow'};
 return null;
}
export function applyCreatureTerritory(s,q,result){
 const a=result.social?.npcId,p=s.creatureTerritories?.[a];
 if(p&&p.request===q.targetId&&result.social.outcome==='shared'){
  const x={receipt:q.requestId,revision:s.revision,grantedAt:s.time,until:s.time+p.duration};
  ((s.creaturePassages??={})[a]??={})[q.actorId]=x;result.creaturePassage={creature:a,visitor:q.actorId,until:x.until};
 }
 const z=s.creatureTerritories?.[q.actorId];
 if(z&&q.targetId===z.breath&&result.combat?.kind==='strike'){
  const x={receipt:q.requestId,at:s.time,readyAt:s.time+z.recovery};(s.creatureBreaths??={})[q.actorId]=x;result.naturalAttack={actor:q.actorId,kind:'auroral-breath',readyAt:x.readyAt};
 }
}
export function creatureTerritoryView(s,who){
 const a=s.actors[who],known=Object.entries(s.creatureTerritories??{}).filter(([,p])=>a.knowledge.includes(p.warning)).map(([creature,p])=>({creature,name:s.actors[creature].living.name,location:p.location,warning:p.warning,safeConduct:passageActive(s,creature,who),...(passageActive(s,creature,who)?{until:s.creaturePassages[creature][who].until}:{})}));
 return known.length?{creatureTerritories:known}:{};
}
