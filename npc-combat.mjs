// Tactical deliberation only reads the actor's own capabilities, goals and observations.
import {recurringCombat} from './combat-routine.mjs';
import {recoveryDefinition,relevantRecovery,recoveryUrgency} from './combat-endurance.mjs';
import {tempoProfile,activeRecovery} from './combat-timing.mjs';
const observed=new Set(['attacked-hit','attacked-miss']);
const outgoing=new Set(['combat-hit','combat-miss','combat-countered','combat-staggered','combat-defeated']);
const horizon=90;
const present=(s,a,b)=>b!==a&&s.actors[b]?.location===s.actors[a].location;
const recent=(s,e)=>s.time-e.time<=horizon;
export function combatAwareness(s,a){
 const n=s.actors[a].agency,threats=new Map(),history=[];
 for(let i=n.memory.length-1;i>=0;i--){
  const e=n.memory[i];if(!recent(s,e))continue;
  const t=s.targets[e.targetId],c=t?.combat;
  if(!['strike','area'].includes(c?.kind))continue;
  if(observed.has(e.outcome)&&(c.kind==='area'?c.opponents.includes(a):c.opponent===a)&&t.context.actorId===e.actorId&&present(s,a,e.actorId)&&t.location===s.actors[a].location&&!threats.has(e.actorId))threats.set(e.actorId,{actorId:e.actorId,kind:c.damageKind,tempo:c.tempo,time:e.time,hit:e.outcome==='attacked-hit'});
  if(c.kind==='strike'&&outgoing.has(e.outcome)&&e.actorId===a&&t.context.actorId===a&&t.location===s.actors[a].location)history.push({opponent:c.opponent,kind:c.damageKind,outcome:e.outcome,time:e.time});
 }
 // A locally observed defeat ends that remembered threat until a later assault.
 for(const [id,t] of threats)if(history.some(e=>e.opponent===id&&e.outcome==='combat-defeated'&&e.time>=t.time))threats.delete(id);
 return {threats,history};
}
export function tacticalAllowed(s,a,g,awareness){
 const t=s.targets[g.targetId];
 if(g.tactic==='retreat')return awareness.threats.size>0&&t.location===s.actors[a].location;
 // No remote pursuit based on hidden enemy coordinates.
 if(t.combat&&t.location!==s.actors[a].location)return false;
 return true;
}
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
function costPressure(s,a,p){
 const actor=s.actors[a],ratios=[];
 const add=(cost,balance)=>{if(cost>0&&Number.isFinite(balance)&&balance>0)ratios.push(Math.min(1,cost/balance));};
 add(p.action.cost,actor.mana);add(p.technique?.cost,s.martial?.[a]?.vital);
 add(p.soulAccess?.su,s.souls?.[a]?.su);add(p.dimensional?.sru,s.dimensional?.[a]?.sru);
 add(p.transmutation?.gcu,s.transmutation?.[a]?.gcu);add(p.transmutation?.metabolic,s.transmutation?.[a]?.metabolic);
 add(p.covenant?.cru,s.covenant?.[a]?.cru);add(p.mysticism?.charge,s.mysticism?.[a]?.charge);
 add(p.godhood?.deu,s.divineFirmaments?.[a]?.deu);
 if(p.godhood?.source===a){add(p.godhood.sourceDeu,s.divineFirmaments?.[a]?.deu);add(p.godhood.reserveSpent,s.divineFirmaments?.[a]?.network?.balance);}
 if(p.godhood?.source===undefined)add(p.godhood?.reserveSpent,s.divineFirmaments?.[a]?.network?.balance);
 if(p.godhood?.kind==='use-manifestation')add(p.godhood.combatUses??1,s.divineFirmaments?.[a]?.manifestation?.remaining);
 const sacred=p.mysticism;
 if(sacred&&(sacred.source===undefined||sacred.source===a)){
  const m=s.mysticism?.[a],fields={'use-manifestation':['manifestation'],'use-legate':['manifestation'],'use-sanctified':['sanctification'],'use-domain':['domain'],'use-mandate':['domain'],'use-incarnation':['incarnation','domain'],'use-sovereign':['incarnation','domain'],'use-sanctum':['domain']};
  for(const k of fields[sacred.kind]??[])add(sacred.combatUses??1,m?.[k]?.remaining);
  if(sacred.domainUses)add(sacred.domainUses,m?.domain?.remaining);
 }
 add(p.soulAccess?.coherence,s.souls?.[a]?.coherence);
 if(p.dimensional?.strain)add(p.dimensional.strain,(s.dimensionalLaws?.[s.dimensional?.[a]?.law]?.strain??0)-(s.dimensional?.[a]?.strain??0));
 if(p.transmutation?.strain)add(p.transmutation.strain,(s.transmutationLaws?.[s.transmutation?.[a]?.law]?.strain??0)-(s.transmutation?.[a]?.strain??0));
 if(p.covenant?.strain)add(p.covenant.strain,(s.covenantLaws?.[s.covenant?.[a]?.law]?.maxStrain??0)-(s.covenant?.[a]?.strain??0));
 // Only inspect a directly owned inscription, never a delegated donor reserve.
 const r=p.runicUse&&s.runicArtifacts?.[p.runicUse.site];if(r?.owner===a){add(p.runicUse.charge,r.charge);add(p.runicUse.wear,r.integrity);}
 return ratios.length?Math.round(Math.max(...ratios)*35):0;
}
export function tacticalAdjustment(s,a,g,p,awareness){
 const actor=s.actors[a],n=actor.agency,h=actor.living.health,c=s.targets[g.targetId].combat,traits=n.personality;
 const hurt=Math.floor(100*(h.maxHp-h.hp)/h.maxHp),threat=awareness.threats.size>0;
 const fear=Math.max(0,...[...awareness.threats.keys()].map(k=>n.relationships[k]?.fear??0));
 const caution=traits.caution,stress=Math.floor((hurt+caution+fear)/3);
 let score=0;
 if(g.tactic==='retreat')return 2*hurt+caution+fear-70-Math.min(20,p.action.seconds)-costPressure(s,a,p);
 if(!c){
  const d=recoveryDefinition(s,a,s.targets[g.targetId]);
  if(threat&&d&&relevantRecovery(s,a,d,awareness.threats)){
   const urgency=recoveryUrgency(s,a,d,p);
   // Restore scarce native resources, but expose oneself to the time and
   // actual cost of the chosen action. High balances favour combat instead.
   return urgency+Math.floor(caution/5)-35-Math.min(20,p.action.seconds)-costPressure(s,a,p);
  }
  if(threat)score+=g.intent==='rest'||g.intent==='treat'?hurt-25:-35;return score-costPressure(s,a,p);
 }
 if(c.kind==='recover')return activeRecovery(s,a)?70+Math.min(30,activeRecovery(s,a).until-s.time)*2-costPressure(s,a,p):-100;
 if(c.kind==='team'){
  // Explicit ally-support goals express cooperation; never infer a private alliance.
  if(c.mode==='cover')score+=Math.floor(traits.compassion/2)+(threat?10:0)-Math.floor(hurt/3);
  else score+=Math.floor(traits.diligence/3)+(threat?15:0);
 }else if(c.kind==='position'){
  score+=c.mode==='sheltered'?(threat?stress+Math.floor(hurt/2):0):(awareness.threats.has(c.opponent)?20:0)+Math.floor((traits.ambition-caution)/5);
 }else if(c.kind==='guard'){
  if(threat){score+=20+stress;const latest=[...awareness.threats.values()].sort((x,y)=>y.time-x.time)[0];
   if(c.mode==='counter')score+=c.against===latest.kind?45:-35;
   if(c.mode==='brace'&&latest.kind==='kinetic')score+=10;
   if(c.mode==='evade'&&hurt>40)score+=15;
  }else score-=15;
 }else if(c.kind==='area'){
  const known=c.opponents.filter(id=>awareness.threats.has(id));score+=Math.min(50,known.length*15)-Math.floor(hurt*caution/150);
 }else if(c.kind==='strike'){
  const foe=awareness.threats.get(c.opponent),rel=n.relationships[c.opponent];
  if(foe){score+=25+Math.floor((rel?.resentment??0)/4);const until=foe.time+(tempoProfile(foe.tempo)?.recovery??0);
   if(until>=s.time+p.action.seconds)score+=25;
  }
  const recentAttempt=awareness.history.find(e=>e.opponent===c.opponent&&e.kind===c.damageKind);
  if(recentAttempt?.outcome==='combat-countered')score-=35-12*((c.investment??1)-1);
  // Known alternative channels are considered from one's own observed results,
  // never a target's private susceptibility or current resource balance.
  if(awareness.history.some(e=>e.opponent===c.opponent&&e.kind!==c.damageKind&&e.outcome==='combat-countered')&&!recentAttempt)score+=12;
  if(recentAttempt?.outcome==='combat-miss')score-=15;
  if(recentAttempt?.outcome==='combat-hit')score+=8;
  if(awareness.history.some(e=>e.opponent===c.opponent&&e.outcome==='combat-staggered'&&e.time+4>=s.time+p.action.seconds))score+=20;
  if(c.tempo==='heavy')score+=Math.floor((traits.ambition-caution)/4)-Math.floor(hurt/5);
  if(c.tempo==='quick'&&threat)score+=Math.floor(stress/3);
  score-=Math.floor(hurt*caution/150);
 }
 if((c.investment??1)>1){const extra=c.investment-1;score+=extra*(Math.floor((traits.ambition-caution)/12)+(threat?4:-8));}
 return clamp(score,-150,200)-costPressure(s,a,p)-Math.min(20,p.action.seconds);
}
export function tacticalOutcome(result){
 const c=result.combat;
 if(c?.kind!=='strike')return null;
 if(!c.hit)return 'combat-miss';
 if(c.incapacitated)return 'combat-defeated';
 if(c.staggered)return 'combat-staggered';
 if(c.damage===0||c.counter?.absorbed>0||c.guard==='brace'||c.coordination?.absorbed>0||c.impact?.nativeAbsorbed>0&&c.impact.nativeAbsorbed>=c.damage)return 'combat-countered';
 return 'combat-hit';
}

export function reactiveCombatGoals(s,a){
 const actor=s.actors[a],n=actor.agency;
 if(!n.combatTactics)return [];
 const observed= combatAwareness(s,a),recovering=!!activeRecovery(s,a);
 if(!observed.threats.size&&!recovering)return [];
 const actions=Object.entries(s.targets).filter(([id,t])=>{
  if(!recurringCombat(t)||t.context.actorId!==a||t.location!==actor.location||t.context.requiresKnowledge.some(k=>!actor.knowledge.includes(k))||n.goals.some(g=>g.targetId===id&&g.intent==='attempt'))return false;
  const c=t.combat;
  if(c.kind==='recover')return recovering;
  if(!observed.threats.size)return false;
  if(c.kind==='guard')return c.mode!=='counter'||[...observed.threats.values()].some(x=>x.kind===c.against);
  if(c.kind==='strike')return observed.threats.has(c.opponent);
  // Never generate a reactive area attack that also includes unobserved actors.
  return c.kind==='area'&&c.opponents.every(b=>observed.threats.has(b));
 }).map(([targetId,t])=>({id:targetId,source:'combat',targetId,intent:'attempt',motive:'survival',priority:20,repeat:true,done:false}));
 if(observed.threats.size)for(const [targetId,t] of Object.entries(s.targets)){
  const d=recoveryDefinition(s,a,t);
  if(!d||!relevantRecovery(s,a,d,observed.threats)||n.goals.some(g=>g.targetId===targetId&&g.intent===d.intent))continue;
  actions.push({id:targetId,source:'combat',targetId,intent:d.intent,motive:'survival',priority:20,repeat:true,done:false});
 }
 return actions;
}
