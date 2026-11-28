// Sustained combat uses existing native recovery actions, not a second regeneration engine.
// The catalogue and NPC scoring share a read-only description of local recovery routes.
const definitions={
 martial:{circulate:['vital','vital','gain']},
 arcane:{circulate:['mana','mana','gain'],stabilize:['arcane-stability','stability','gain']},
 soul:{meditate:['SU','su','gain'],stabilize:['soul-coherence','coherence','gain']},
 runic:{'charge-core':['runic-charge','charge','amount'],'repair-artifact':['runic-integrity','integrity',null]},
 dimensional:{recover:['SRU','sru','gain'],stabilize:['spatial-strain','strain','relief']},
 transmutation:{nourish:['metabolic','metabolic','metabolicGain'],'generate-charge':['GCU','gcu','chargeGain'],regulate:['regulatory-strain','strain','relief']},
 covenant:{resonate:['CRU','cru','gain'],regulate:['covenant-strain','strain','relief']},
 mysticism:{'prepare-rite':['sacred-charge','charge','gain']},
 godhood:{'draw-essence':['DEU','deu','gain']}
};
const states={soul:'souls',godhood:'divineFirmaments'};
const positive=x=>Number.isSafeInteger(x)&&x>0;
const validLocal=(s,a,t)=>!!t&&!t.secret&&!t.opportunity&&t.location===s.actors[a]?.location;
export function recoveryDefinition(s,a,t){
 if(!validLocal(s,a,t))return null;
 for(const [system,kinds] of Object.entries(definitions)){
  const p=t[system],d=p&&Object.hasOwn(kinds,p.kind)&&kinds[p.kind];
  if(!d)continue;
  const m=s[states[system]??system]?.[a];
  if(!m||m.law!==p.law)return null;
  if(system==='runic'&&s.runicArtifacts?.[p.subject]?.owner!==a)return null;
  if(system==='godhood'&&!s.actors[a].knowledge.includes(s.divineEssenceSources?.[p.subject]?.fact))return null;
  return {system,kind:p.kind,intent:'cultivate-'+system,resource:d[0],field:d[1],gainField:d[2],...(system==='runic'?{site:p.subject}:{})};
 }
 return null;
}
function balance(s,a,d){
 if(d.resource==='mana')return s.actors[a].mana;
 if(d.system==='runic')return s.runicArtifacts[d.site][d.field];
 return s[states[d.system]??d.system][a][d.field];
}
function gain(p,d){
 if(d.system==='runic'&&d.kind==='charge-core')return p.runic.p.amount;
 if(d.system==='runic')return 0; // Actual restoration remains in the repair resolver.
 const n=p[d.system];return n?.[d.gainField]??0;
}
export function recoveryCatalogue(s,a,prepare){
 if(!s.actors[a]?.living?.health.hp||s.lifecycles?.[a]?.death||s.reincarnations?.[a])return [];
 const options=[];
 for(const [targetId,t] of Object.entries(s.targets)){
  const d=recoveryDefinition(s,a,t);if(!d)continue;
  const p=prepare(targetId,d.intent),ready=!p.reason;
  options.push({targetId,system:d.system,kind:d.kind,intent:d.intent,resource:d.resource,seconds:ready?p.action.seconds:t[d.system].seconds,ready,...(d.site?{site:d.site}:{}),...(ready?{manaCost:p.action.cost}:{})});
 }
 return options.sort((x,y)=>x.targetId<y.targetId?-1:x.targetId>y.targetId?1:0);
}
const nativeKey={martial:['martialUse','martialIntentUse'],arcane:['arcaneUse'],soul:['soulAccess'],runic:['runicUse'],dimensional:['dimensionalUse'],transmutation:['transmutationUse'],covenant:['covenantUse'],mysticism:['mysticismUse'],godhood:['godhoodUse']};
function knownCombat(s,a,t){
 return validLocal(s,a,t)&&t.combat?.repeatable===true&&t.context?.actorId===a&&t.context.requiresKnowledge.every(k=>s.actors[a].knowledge.includes(k));
}
export function relevantRecovery(s,a,d,threats){
 // Only a capability the actor actually knows and can select against an
 // observed assailant justifies autonomous replenishment during a fight.
 return Object.values(s.targets).some(t=>{
  if(!knownCombat(s,a,t))return false;
  const c=t.combat;
  if(c.kind==='strike'&&!threats.has(c.opponent)||c.kind==='area'&&!c.opponents.every(b=>threats.has(b)))return false;
  if(!['strike','area','guard'].includes(c.kind))return false;
  if(d.resource==='mana')return t.context.cost>0||!!t.arcaneUse||!!t.runicUse;
  if(d.system==='runic')return t.runicUse?.site===d.site;
  return nativeKey[d.system].some(k=>!!t[k]);
 });
}
export function recoveryUrgency(s,a,d,p){
 const current=balance(s,a,d),amount=gain(p,d);
 if(!Number.isSafeInteger(current)||current<0)return 0;
 if(d.field==='strain'){
  const m=s[states[d.system]??d.system][a],l=s[d.system+'Laws']?.[m.law],limit=l?.maxStrain??l?.strain;
  return positive(limit)&&positive(amount)?Math.min(100,Math.floor(100*current/limit)):0;
 }
 // Gain relative to actual remaining reserve. This does not estimate enemy
 // reserves, promise recovery success, or add any resource to state.
 if(d.system==='runic'&&d.kind==='repair-artifact'){
  const site=s.runicSites[d.site],pat=s.runicPatterns[site.pattern],limit=s.runicLaws[pat.law].materials[pat.material].durability;
  return positive(limit)?Math.floor(100*(limit-current)/limit):0;
 }
 return positive(amount)?Math.floor(100*amount/(Math.max(1,current)+amount)):0;
}
