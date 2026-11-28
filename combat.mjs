// Actor-targeted combat uses the engine's contextual action, roll and health owners.
import {validatePhysical,preparePhysical} from './physical-health.mjs';
import {offensiveSystem,nativeOffense} from './combat-offense.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x));
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const modes=['evade','brace'],WINDOW=30;
const native=['martialUse','martialIntentUse','arcaneUse','runicUse','soulAccess','dimensionalUse','transmutationUse','covenantUse','mysticismUse','godhoodUse'];
const basic=['location','progress','secret','context','combat'];
export function validateCombat(s){
 for(const [id,t] of Object.entries(s.targets)){if(!own(t,'combat'))continue;const c=t.combat,a=t.context?.actorId;
  if(!rec(c)||!t.context||!s.actors[a]?.living||!only(t,[...basic,...native])||native.filter(k=>own(t,k)).length>1)throw Error('invalid combat target');
  if(c.kind==='guard'){if(!only(c,['kind','mode','requires'])||!modes.includes(c.mode)||native.some(k=>own(t,k))||!int(t.context.cost,1)||t.context.seconds>WINDOW)throw Error('invalid combat guard');validatePhysical({physical:{requires:c.requires}});continue;}
  if(c.kind!=='strike'||!only(c,['kind','opponent','damage','damageKind','fatal','injury','requires','scaling'])||c.opponent===a||!own(s.actors,c.opponent)||!s.actors[c.opponent].living||!int(c.damage,1)||!['kinetic','magical','spiritual'].includes(c.damageKind)||c.fatal===true&&!own(s.lifecycles,c.opponent))throw Error('invalid combat strike');
  if(own(c,'scaling')&&(!['native','patronage'].includes(c.scaling)||!offensiveSystem(t)||c.scaling==='patronage'&&native.some(k=>own(t,k)))||['covenantUse','mysticismUse','godhoodUse'].some(k=>own(t,k))&&c.scaling!=='native')throw Error('invalid native combat scaling');
  validatePhysical({physical:{requires:c.requires,onSuccess:effect(c)}});
 }
 for(const [a,actor] of Object.entries(s.actors)){if(!own(actor,'combatGuard'))continue;const g=actor.combatGuard,t=s.targets[g?.targetId];
  if(!only(g,['targetId','mode','until','revision'])||!actor.living||t?.combat?.kind!=='guard'||t.context.actorId!==a||t.context.uses!==0||t.progress!==1||g.mode!==t.combat.mode||!int(g.revision,1,s.revision)||!int(g.until,1)||g.until-s.time>WINDOW)throw Error('invalid combat guard state');
 }
}
function effect(c){return {damage:c.damage,damageKind:c.damageKind,...(own(c,'fatal')?{fatal:c.fatal}:{}),...(own(c,'injury')?{injury:c.injury}:{})};}
export function activeCombatGuard(s,a,seconds=0){const g=s.actors[a]?.combatGuard;return live(s,a)&&g&&s.targets[g.targetId]?.location===s.actors[a].location&&g.until>s.time&&g.until-s.time>=seconds?g:null;}
export function prepareCombat(s,q,t,seconds,plans={}){const c=t.combat;if(!c)return null;const a=q.actorId,bad={reason:'combat-capability'};
 if(q.intent!=='attempt'||t.context.actorId!==a||!live(s,a)||s.actors[a].location!==t.location||s.actors[a].living.health.injuries.some(i=>i.blocks?.some(k=>c.requires?.includes(k))))return bad;
 if(c.kind==='guard')return activeCombatGuard(s,a)||s.time>Number.MAX_SAFE_INTEGER-seconds-WINDOW?bad:{kind:'guard',mode:c.mode};
 const b=c.opponent,x=s.actors[b];if(!live(s,b)||x.location!==t.location)return {reason:'combat-opponent-unavailable'};
 const guard=activeCombatGuard(s,b,seconds),dc=Math.max(1,10+Math.floor((x.attribute-10)/2)+x.proficiency+(guard?.mode==='evade'?4:0));if(!int(dc,1))return {reason:'overflow'};
 const offense=c.scaling?nativeOffense(s,a,t,plans):null;if(offense?.reason)return offense;
 const physical=preparePhysical(x,{physical:{onSuccess:effect({...c,damage:offense?.potentialDamage??c.damage})}},s.revision,q.targetId);if(physical.reason)return physical;
 return {kind:'strike',opponent:b,dc,physical,guard:guard?.mode??null,...(offense?{offense}:{})};
}
export function applyCombatGuard(s,q,p,success){if(!success)return {kind:'guard',established:false};const a=s.actors[q.actorId];a.combatGuard={targetId:q.targetId,mode:p.mode,until:s.time+WINDOW,revision:s.revision};return {kind:'guard',established:true,mode:p.mode,until:a.combatGuard.until};}
export function incomingCombat(s,p,success){const b=s.actors[p.opponent];if(p.guard)delete b.combatGuard;if(!success)return null;
 const raw=p.physical.onSuccess,absorbed=p.guard==='brace'?Math.floor(raw.damage/3):0;return {...p.physical,onSuccess:{...raw,damage:raw.damage-absorbed}};
}
export function combatView(s,a){const g=activeCombatGuard(s,a);return g?{combatGuard:{mode:g.mode,until:g.until}}:{};}
