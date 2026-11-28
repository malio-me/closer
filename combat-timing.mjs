// Combat tempo uses the world clock; no separate round counter or queued attack.
import {completedCombat} from './combat-routine.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const profiles=Object.freeze({quick:{seconds:2,recovery:2},committed:{seconds:5,recovery:5},heavy:{seconds:8,recovery:10}});
export function tempoProfile(tempo){return own(profiles,tempo)?profiles[tempo]:null;}
export function activeRecovery(s,a,seconds=0){
 const x=s.actors[a]?.combatRecovery;
 return x&&x.until>s.time&&x.until-s.time>=seconds?x:null;
}
export function validateRecovery(s,a){
 const x=s.actors[a].combatRecovery;if(!own(s.actors[a],'combatRecovery'))return;
 const t=s.targets[x?.targetId],r=typeof x?.receipt==='string'&&s.history?.[x.receipt]?.result,c=r?.combat;
 const e=c?.recovery?.find(z=>z.actorId===a),impact=c?.kind==='area'?c.impacts?.find(z=>z.opponent===a):c;
 if(!x||Object.keys(x).length!==5||!s.actors[a].living||!['strike','area'].includes(t?.combat?.kind)||!tempoProfile(t.combat.tempo)||!completedCombat(t)||!int(x.revision,1,s.revision)||!int(x.until,1)||x.until-s.time>10||!['exertion','stagger'].includes(x.cause)||r?.revision!==x.revision||r?.status!=='committed'||!['strike','area'].includes(c?.kind)||c.kind!==t.combat.kind||c.targetId!==x.targetId||!e||e.until!==x.until||e.cause!==x.cause||(x.cause==='exertion'?t.context.actorId!==a:(t.combat.kind==='area'?!t.combat.opponents.includes(a):t.combat.opponent!==a)||t.combat.tempo!=='heavy'||!impact?.hit||!impact.damage))throw Error('invalid combat recovery evidence');
}
export function prepareTempo(s,q,t,seconds){
 const c=t.combat,profile=tempoProfile(c.tempo);
 if(!profile)return null;
 if(seconds<profile.seconds||s.time>Number.MAX_SAFE_INTEGER-seconds-profile.recovery)return {reason:'combat-tempo'};
 return {tempo:c.tempo,recovery:profile.recovery};
}
export function exposedDefence(s,a,seconds){return activeRecovery(s,a,seconds)?3:0;}
export function commitTempo(s,q,p,harm){
 if(!p.tempo)return null;
 const recovery=[];
 const set=(a,duration,cause)=>{
  const actor=s.actors[a],until=s.time+duration,old=activeRecovery(s,a);
  if(old&&old.until>=until)return;
  actor.combatRecovery={until,cause,targetId:q.targetId,revision:s.revision,receipt:q.requestId};
  recovery.push({actorId:a,until,cause});
 };
 // A paid attack creates its opening even on an opposed miss.
 set(q.actorId,p.tempo.recovery,'exertion');
 // A heavy blow that actually reaches health may disrupt a standing guard and
 // stagger its target. Fully absorbed attacks never create this effect.
 const victim=s.actors[p.opponent],h=victim.living.health;
 const stagger=p.tempo.tempo==='heavy'&&h.hp>0&&-(harm?.hpDelta??0)>=Math.max(1,Math.ceil(h.maxHp/10));
 if(stagger){delete victim.combatGuard;set(p.opponent,4,'stagger');}
 return {tempo:p.tempo.tempo,targetId:q.targetId,recovery,...(stagger?{staggered:true}:{})};
}
export function recoveryView(s,a){const r=activeRecovery(s,a);return r?{combatRecovery:{until:r.until,remaining:r.until-s.time,cause:r.cause}}:{};}
