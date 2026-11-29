import {embodiedCapability} from './native-durability.mjs';
import {staminaRecovery} from './physical-health.mjs';
import {evolvedAttack} from './biological-evolution.mjs';
// Actor-targeted combat uses the engine's contextual action, roll and health owners.
import {validatePhysical,preparePhysical} from './physical-health.mjs';
import {offensiveSystem,nativeOffense} from './combat-offense.mjs';
import {counterDefinition,prepareCounter,validCounter,counterAbsorption} from './combat-defense.mjs';
import {tempoProfile,activeRecovery,validateRecovery,prepareTempo,exposedDefence,recoveryView} from './combat-timing.mjs';
import {groupDefinition,validateGroupState,prepareGroup,prepareGroupStrike,consumeGroup,coverAbsorption,groupView,clearGroupMovement} from './combat-team.mjs';
import {validBattlefield,prepareBattlefield} from './military-native.mjs';
import {recurringCombat,validCombatRoutine,completedCombat} from './combat-routine.mjs';
import {deliveryPrecision,nativeEvasion,refinedNative} from './native-combat-delivery.mjs';
import {authorityContest} from './combat-authority.mjs';
import {tacticalBreach,supportedPressure} from './combat-survival.mjs';
import {domainContest,combinedAuthorityPressure} from './combat-domains.mjs';
import {validateHunterCounter,prepareHunterCounter} from './adventurer-contracts.mjs';
import {weaponDelivery,armorDelivery,spendEquipmentWear} from './crafted-equipment.mjs';
import {validInvestment} from './combat-investment.mjs';
import {trackingDefinition,prepareTracking} from './combat-pursuit.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x));
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const modes=['evade','brace','counter'],WINDOW=30;
const native=['martialUse','martialIntentUse','arcaneUse','runicUse','soulAccess','dimensionalUse','transmutationUse','covenantUse','mysticismUse','godhoodUse'];
const basic=['location','progress','secret','context','combat','beastUtility'];
// Optional location-bound metre coordinates. The existing actor and clock
// remain the owners. Only trusted authored movement routes can establish
// or change position; no arbitrary player-supplied coordinate writes.
const coordinate=x=>only(x,['x','y'])&&Object.keys(x).length===2&&int(x.x,-1000000,1000000)&&int(x.y,-1000000,1000000);
const samePoint=(a,b)=>a.x===b.x&&a.y===b.y;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function position(s,a){return s.actors[a]?.combatCoordinates??null;}
function contact(s,a,b,c,seconds){
 const x=position(s,a),y=position(s,b);
 if(!x&&!y&&c.reach===undefined)return null;
 if(!x||!y)return {reason:'combat-position-unknown'};
 const reach=c.reach??(c.damageKind==='kinetic'?2:30),d=distance(x,y);
 if(d>reach)return {reason:'combat-out-of-reach'};
 return {distance:d,reach,at:s.time+seconds};
}
function prepareReposition(s,a,t,seconds){
 const c=t.combat,actor=s.actors[a],old=position(s,a);
 if(old&&!samePoint(old,c.from)||!actor.living?.health.hp)return {reason:'combat-position-unavailable'};
 const d=distance(c.from,c.to),speed=1+embodiedCapability(s,a).agility;
 return {kind:'reposition',from:{...c.from},to:{...c.to},distance:d,seconds:Math.max(seconds,Math.ceil(d/speed)),staminaCost:Math.max(1,Math.ceil(d/4))};
}
export function applyReposition(s,q,p,success){
 if(!success)return {kind:'reposition',moved:false};
 const a=s.actors[q.actorId];a.combatCoordinates={location:a.location,...p.to};
 delete a.combatGuard;clearGroupMovement(s,q.actorId);
 return {kind:'reposition',moved:true,from:p.from,to:p.to,distance:p.distance,arrivedAt:s.time};
}
export function validateCombat(s){
 for(const [id,t] of Object.entries(s.targets)){if(!own(t,'combat'))continue;const c=t.combat,a=t.context?.actorId;
  if(!rec(c)||!t.context||!s.actors[a]?.living||!only(t,[...basic,...native])||native.filter(k=>own(t,k)).length>1||!validCombatRoutine(s,t)||!validInvestment(s,t))throw Error('invalid combat target');
  if(['team','position'].includes(c.kind)){
   if(native.some(k=>own(t,k))||!groupDefinition(s,t)||!int(t.context.cost,1)||!int(t.context.seconds,1,WINDOW)||t.context.successFacts.length)throw Error('invalid combat group action');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='track'){
   if(!trackingDefinition(s,t)||native.filter(k=>own(t,k)).length!==1)throw Error('invalid native tracking action');continue;
  }
  if(c.kind==='reposition'){
   if(!only(c,['kind','from','to','requires','repeatable'])||!coordinate(c.from)||!coordinate(c.to)||samePoint(c.from,c.to)||native.some(k=>own(t,k))||!int(t.context.cost,1)||t.context.dc!==1||t.context.successFacts.length)throw Error('invalid combat reposition');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='recover'){
   if(!only(c,['kind','repeatable'])||native.some(k=>own(t,k))||t.context.cost!==0||!int(t.context.seconds,1,10)||t.context.dc!==1||t.context.successFacts.length)throw Error('invalid combat recovery action');continue;
  }
  if(c.kind==='guard'){
   if(!modes.includes(c.mode)||t.context.seconds>WINDOW)throw Error('invalid combat guard');
   if(c.mode==='counter'){
    if(!only(c,['kind','mode','requires','against','scaling','repeatable','investment'])||!counterDefinition(t)||!int(t.context.cost)||c.scaling==='patronage'&&native.some(k=>own(t,k)))throw Error('invalid combat counter');
   }else if(!only(c,['kind','mode','requires','repeatable'])||native.some(k=>own(t,k))||!int(t.context.cost,1))throw Error('invalid combat guard');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='battlefield'){
   if(!validBattlefield(s,t)||c.scaling==='patronage'&&native.some(k=>own(t,k)))throw Error('invalid native battlefield application');
   validatePhysical({physical:{requires:c.requires}});continue;
  }
  if(c.kind==='area'){
   if(!only(c,['kind','opponents','damage','damageKind','fatal','injury','requires','scaling','tempo','repeatable','investment','reach'])||own(c,'reach')&&!int(c.reach,1,2000000)||!Array.isArray(c.opponents)||c.opponents.length<2||c.opponents.length>12||new Set(c.opponents).size!==c.opponents.length||c.opponents.some(b=>typeof b!=='string'||b===a||!own(s.actors,b)||!s.actors[b].living||c.fatal===true&&!own(s.lifecycles,b))||!int(c.damage,c.opponents.length)||!['kinetic','magical','spiritual'].includes(c.damageKind)||c.scaling!=='native'||!offensiveSystem(t)||!['committed','heavy'].includes(c.tempo)||t.context.seconds<tempoProfile(c.tempo).seconds)throw Error('invalid combat area');
   validatePhysical({physical:{requires:c.requires,onSuccess:effect(c)}});continue;
  }
  if(c.kind!=='strike'||!only(c,['kind','opponent','damage','damageKind','fatal','injury','requires','scaling','tempo','repeatable','investment','weapon','weaponPower','naturalForm','hunterKit','reach'])||own(c,'reach')&&!int(c.reach,1,2000000)||own(c,'weapon')&&c.weapon!==true||own(c,'weaponPower')&&(c.weaponPower!==true||c.weapon!==true)||c.opponent===a||!own(s.actors,c.opponent)||!s.actors[c.opponent].living||!int(c.damage,1)||!['kinetic','magical','spiritual'].includes(c.damageKind)||c.fatal===true&&!own(s.lifecycles,c.opponent))throw Error('invalid combat strike');
  validateHunterCounter(s,t);
  if(own(c,'scaling')&&(!['native','patronage'].includes(c.scaling)||!offensiveSystem(t)||c.scaling==='patronage'&&native.some(k=>own(t,k)))||['covenantUse','mysticismUse','godhoodUse'].some(k=>own(t,k))&&c.scaling!=='native')throw Error('invalid native combat scaling');
  if(own(c,'tempo')&&(!tempoProfile(c.tempo)||t.context.seconds<tempoProfile(c.tempo).seconds))throw Error('invalid combat tempo');
  validatePhysical({physical:{requires:c.requires,onSuccess:effect(c)}});
 }
 for(const [a,actor] of Object.entries(s.actors)){
  if(own(actor,'combatCoordinates')){const p=actor.combatCoordinates;if(!actor.living||!only(p,['location','x','y'])||p.location!==actor.location||!coordinate({x:p.x,y:p.y}))throw Error('invalid combat coordinates');}
  validateRecovery(s,a);validateGroupState(s,a);if(!own(actor,'combatGuard'))continue;const g=actor.combatGuard,t=s.targets[g?.targetId];
  if(!only(g,['targetId','mode','until','revision',...(g?.mode==='counter'?['counter','receipt']:recurringCombat(t)?['receipt']:[])])||!actor.living||t?.combat?.kind!=='guard'||t.context.actorId!==a||!completedCombat(t,true)||g.mode!==t.combat.mode||!int(g.revision,1,s.revision)||!int(g.until,1)||g.until-s.time>WINDOW)throw Error('invalid combat guard state');
  if(g.mode!=='counter'&&recurringCombat(t)){
   const r=s.history?.[g.receipt]?.result,x=r?.combat;
   if(typeof g.receipt!=='string'||r?.revision!==g.revision||r?.status!=='committed'||r?.success!==true||x?.kind!=='guard'||x.established!==true||x.actorId!==a||x.targetId!==g.targetId||x.mode!==g.mode||x.until!==g.until)throw Error('invalid recurring combat guard evidence');
  }
  if(g.mode==='counter'){
   const r=typeof g.receipt==='string'&&s.history?.[g.receipt]?.result,x=r?.combat;
   if(!validCounter(t,g.counter)||r?.revision!==g.revision||r?.success!==true||x?.kind!=='guard'||x.established!==true||x.actorId!==a||x.targetId!==g.targetId||x.mode!=='counter'||x.until!==g.until||!validCounter(t,x.counter)||x.counter.capacity!==g.counter.capacity||x.counter.reinforced!==g.counter.reinforced)throw Error('invalid combat counter evidence');
  }
 }
}
function effect(c){return {damage:c.damage,damageKind:c.damageKind,...(own(c,'fatal')?{fatal:c.fatal}:{}),...(own(c,'injury')?{injury:c.injury}:{})};}
export function activeCombatGuard(s,a,seconds=0){const g=s.actors[a]?.combatGuard;return live(s,a)&&g&&s.targets[g.targetId]?.location===s.actors[a].location&&g.until>s.time&&g.until-s.time>=seconds?g:null;}
export function prepareCombat(s,q,t,seconds,plans={}){const c=t.combat;if(!c)return null;const a=q.actorId,bad={reason:'combat-capability'};
 if(q.intent!=='attempt'||t.context.actorId!==a||!live(s,a)||s.actors[a].location!==t.location||s.actors[a].living.health.injuries.some(i=>i.blocks?.some(k=>c.requires?.includes(k))))return bad;
 if(c.kind==='recover'){
  const h=s.actors[a].living.health,staminaGain=Object.hasOwn(h,'stamina')?staminaRecovery(h,Math.floor(seconds/2)):0;
  return activeRecovery(s,a)||staminaGain?{kind:'recover',...(staminaGain?{staminaGain}:{})}:{reason:'combat-recovery-unneeded'};
 }
 if(activeRecovery(s,a))return {reason:'combat-recovering'};
 if(c.kind==='reposition')return prepareReposition(s,a,t,seconds);
 if(c.kind==='track')return prepareTracking(s,q,t,plans);
 if(c.kind==='battlefield'){const field=prepareBattlefield(s,q,t,seconds,plans);return field.reason?field:{...field,precision:deliveryPrecision(s,a,t,field.power.system,plans)};}
 if(['team','position'].includes(c.kind))return prepareGroup(s,q,t,seconds);
 if(c.kind==='guard'){
  if(activeCombatGuard(s,a)||s.time>Number.MAX_SAFE_INTEGER-seconds-WINDOW)return bad;
  if(c.mode!=='counter')return {kind:'guard',mode:c.mode};
  const counter=prepareCounter(s,a,t,plans);return counter.reason?counter:{kind:'guard',mode:c.mode,counter};
 }
 const tempo=prepareTempo(s,q,t,plans.preparationSeconds??seconds);if(tempo?.reason)return tempo;
 if(c.kind==='area'){
  const offense=nativeOffense(s,a,t,plans);if(offense.reason)return offense;
  // Divide the single paid output over the authored footprint, even if some
  // intended occupants have moved away. No refund or concentration on survivors.
  const count=BigInt(c.opponents.length),power=BigInt(offense.potentialDamage),share=power/count,remainder=power%count,refined=!!refinedNative(s,a,t,offense.system,plans);
  if(share===0n)return {reason:'combat-area-output'};
  const impacts=[];
  for(let i=0;i<c.opponents.length;i++){
   const b=c.opponents[i];if(!live(s,b)||s.actors[b].location!==t.location)continue;
   const approach=contact(s,a,b,c,seconds);if(approach?.reason)continue;
   const p=prepareImpact(s,q,{...t,combat:{...c,opponent:b}},seconds,Number(share+(BigInt(i)<remainder?1n:0n)),offense,refined);
   if(approach)p.contact=approach;
   if(p.reason)return p;impacts.push(p);
  }
  if(!impacts.length)return {reason:'combat-opponent-unavailable'};
  return {kind:'area',dc:Math.min(...impacts.map(x=>x.dc)),offense,tempo,impacts,precision:deliveryPrecision(s,a,t,offense.system,plans)};
 }
 const b=c.opponent;if(!live(s,b)||s.actors[b].location!==t.location)return {reason:'combat-opponent-unavailable'};
 const approach=contact(s,a,b,c,seconds);if(approach?.reason)return approach;
 const offense=c.scaling?nativeOffense(s,a,t,plans):null;if(offense?.reason)return offense;
 const weapon=weaponDelivery(s,a,t,offense,seconds);if(weapon?.reason)return weapon;
 const kit=prepareHunterCounter(s,q,t);if(kit?.reason)return kit;
 const baseDamage=weapon?.damage??offense?.potentialDamage??Math.min(Number.MAX_SAFE_INTEGER-evolvedAttack(s,a,t),c.damage)+evolvedAttack(s,a,t);
 const body=embodiedCapability(s,a),unarmed=c.damageKind==='kinetic'&&!c.weapon&&!c.naturalForm&&!c.hunterKit&&!offense&&!native.some(k=>own(t,k));
 const damage=unarmed?Number([BigInt(baseDamage)*BigInt(body.force),BigInt(Number.MAX_SAFE_INTEGER)].reduce((x,y)=>x<y?x:y)):baseDamage;
 const p=prepareImpact(s,q,t,seconds,damage,offense,!!offense&&!!refinedNative(s,a,t,offense.system,plans));if(p.reason)return p;
 return {...p,...(approach?{contact:approach}:{}),...(kit?{kit}:{}),...(tempo?{tempo}:{}),...(offense?{offense}:{}),...(weapon?{weapon}:{}),...(offense||weapon?{precision:(offense?deliveryPrecision(s,a,t,offense.system,plans):0)+(weapon?.precision??0)}:{})};
}
function prepareImpact(s,q,t,seconds,damage,offense,refined){
 const c=t.combat,b=c.opponent,x=s.actors[b];
 const opening=exposedDefence(s,b,seconds),group=prepareGroupStrike(s,q,t,seconds);
 const current=activeCombatGuard(s,b,seconds),guard=current?.mode==='counter'&&current.counter.against!==c.damageKind?null:current;
 const contest=authorityContest(t,offense,refined,damage,guard?.counter,s.targets[guard?.targetId]);
 const domain=domainContest(s,q.actorId,b,t,seconds,offense,refined);
 const support=supportedPressure(combinedAuthorityPressure(contest,domain),group),pressure=support.adjustment;
 const breach=tacticalBreach(t,refined,group,opening);
 const dc=Math.max(1,10+Math.floor((x.attribute-10)/2)+x.proficiency+(guard?.mode==='evade'?4:0)-opening+(group?.adjustment??0) +nativeEvasion(s,b,c.damageKind)+pressure+(c.damageKind==='kinetic'?embodiedCapability(s,b).agility-embodiedCapability(s,q.actorId).agility:0));if(!int(dc,1))return {reason:'overflow'};
 const physical=preparePhysical(x,{physical:{onSuccess:effect({...c,damage})}},s.revision,q.targetId);if(physical.reason)return physical;
 return {kind:'strike',opponent:b,dc,physical,guard:guard?.mode??null,...(group?{group}:{}),...(opening?{opening}:{}),...(guard?.counter?{counter:guard.counter}:{}),...(contest?{authorityContest:contest.report}:{}),...(domain?{domainContest:domain.report}:{}),...(breach?{breach}:{}),...(support.support?{authoritySupport:support.support}:{}),...((contest&&domain||support.support)?{authorityPressure:pressure>0?'suppressed':pressure<0?'dominant':'contested'}:{})};
}
export function applyCombatGuard(s,q,p,success){if(!success)return {kind:'guard',established:false};const a=s.actors[q.actorId];a.combatGuard={targetId:q.targetId,mode:p.mode,until:s.time+WINDOW,revision:s.revision,...(p.counter?{counter:{...p.counter},receipt:q.requestId}:recurringCombat(s.targets[q.targetId])?{receipt:q.requestId}:{})};return {kind:'guard',established:true,mode:p.mode,until:a.combatGuard.until,...(p.counter?{actorId:q.actorId,targetId:q.targetId,counter:{...p.counter}}:recurringCombat(s.targets[q.targetId])?{actorId:q.actorId,targetId:q.targetId}:{})};}
export function incomingCombat(s,p,success){const b=s.actors[p.opponent];if(p.guard)delete b.combatGuard;consumeGroup(s,p.group);if(!success)return null;
 const raw=p.physical.onSuccess,absorbed=p.guard==='brace'?Math.floor(raw.damage/3):counterAbsorption(p.counter,raw.damage,raw.damageKind);const cover=coverAbsorption(p.group,raw.damage-absorbed);const armor=armorDelivery(s,p.opponent,raw.damageKind,raw.damage-absorbed-cover),damage=raw.damage-absorbed-cover-(armor?.absorbed??0);return {...p.physical,onSuccess:{...raw,damage,...(!damage?{injury:undefined,fatal:false}:{})},...(cover?{groupAbsorbed:cover}:{}),...(armor?{armor:{item:armor.item,absorbed:armor.absorbed,...(armor.wear?{integrity:spendEquipmentWear(s,armor)}:{})}}:{})};
}
export function combatView(s,a){const g=activeCombatGuard(s,a);return {...recoveryView(s,a),...groupView(s,a),...(position(s,a)?{combatCoordinates:{...position(s,a)}}:{}),...(g?{combatGuard:{mode:g.mode,until:g.until,...(g.counter?{counter:{...g.counter}}:{})}}:{})};}
