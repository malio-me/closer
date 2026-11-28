// Distinct biological morphs, not a shared cultivation ladder. Wildlife
// retains the original species, actor, ecological reservation and history.
import {advanceHealth} from './living-actor.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const forms={
 'prismatic-glasswing':{species:'species-glasswing',name:'Prismatic Glasswing',proofs:['wing-load','scale-resonance'],hp:24,attack:5,minimumHp:50,cost:12,seconds:900,ability:{name:'Prism Discharge',damage:26,channel:'magical',cost:8,recovery:45,part:'scales'}},
 'rimefang':{species:'species-frostmaw',name:'Rimefang Wolf',proofs:['cold-endurance','predatory-control'],hp:18,attack:4,minimumHp:45,cost:10,seconds:600,ability:{name:'Rime Pulse',damage:22,channel:'magical',cost:7,recovery:30,part:'jaws'}},
 'basalt-glasswing':{species:'species-glasswing',name:'Basalt Glasswing',proofs:['impact-bracing','scale-density'],hp:40,attack:2,minimumHp:55,cost:14,seconds:1200,resistance:20,ability:{name:'Basalt Ram',damage:24,channel:'kinetic',cost:5,recovery:20,part:'scales'}},
 'shadowfang':{species:'species-frostmaw',name:'Shadowfang Wolf',proofs:['silent-pursuit','precision-bite'],hp:8,attack:9,minimumHp:40,cost:11,seconds:720,ability:{name:'Shadowfang Pounce',damage:30,channel:'kinetic',cost:6,recovery:25,part:'legs'}}
};
const potential={
 'glasswing-versatile':{species:'species-glasswing',forms:['prismatic-glasswing','basalt-glasswing']},
 'glasswing-resonant':{species:'species-glasswing',forms:['prismatic-glasswing']},
 'glasswing-dense':{species:'species-glasswing',forms:['basalt-glasswing']},
 'frostmaw-versatile':{species:'species-frostmaw',forms:['rimefang','shadowfang']},
 'frostmaw-rime':{species:'species-frostmaw',forms:['rimefang']},
 'frostmaw-stalker':{species:'species-frostmaw',forms:['shadowfang']}
};
export function validBiologicalPotential(w){return own(potential,w.potential)&&potential[w.potential].species===w.species;}
const eligible=(a,form)=>!a.wildlife.potential||potential[a.wildlife.potential]?.forms.includes(form);
export const biologicalForm=id=>own(forms,id)?structuredClone(forms[id]):undefined;
const matches=(s,a,f)=>s.actors[a]?.wildlife?.species===f.species&&s.actors[a]?.living?.origin==='wildlife';
const proved=(s,a,key,cap)=>s.actors[a].living.evidence?.some(x=>x.kind==='demonstrate'&&x.law==='guided-practice-v1'&&x.discipline==='biology-'+key&&x.capability===cap&&s.targets[x.targetId]?.biologicalTrial?.actor===a&&s.targets[x.targetId]?.biologicalTrial?.form===key);
export function validateEvolution(s){
 for(const [target,t] of Object.entries(s.targets)){
  if(own(t.combat,'naturalForm')){const key=t.combat.naturalForm,f=forms[key],x=f?.ability,a=t.context?.actorId;if(!own(forms,key)||!x||!matches(s,a,f)||!s.actors[a].wildlife.anatomy.includes(x.part)||t.combat.kind!=='strike'||t.combat.damage!==x.damage||t.combat.damageKind!==x.channel||t.context.cost!==x.cost||t.context.seconds!==5||!t.combat.repeatable||t.combat.scaling||t.combat.weapon||!t.combat.requires?.includes(x.part))throw Error('invalid evolved ability');}
  if(!own(t,'biologicalTrial')&&!own(t,'biologicalEvolution'))continue;
  const trial=own(t,'biologicalTrial'),z=t[trial?'biologicalTrial':'biologicalEvolution'],f=forms[z?.form];
  if(!only(z,['actor','form'])||!id(z.actor)||!own(forms,z.form)||!matches(s,z.actor,f)||own(t,trial?'biologicalEvolution':'biologicalTrial')||['combat','goods','ascension','opportunity','nativePractice','healthCare','travel','profession','social','martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism','godhood','patronage'].some(k=>own(t,k)))throw Error('invalid biological target');
  if(trial){const p=t.nativeChallenge;if(!p||t.context||p.kind!=='demonstrate'||p.discipline!=='biology-'+z.form||!f.proofs.includes(p.capability)||p.cost<2||p.minimumCP!==0||!t.physical?.onFailure?.damage)throw Error('invalid biological trial');}
  else if(t.nativeChallenge||t.context?.actorId!==z.actor||t.context.cost!==f.cost||t.context.seconds!==f.seconds||t.context.uses>1||t.context.successFacts.length||!t.physical?.onFailure?.damage)throw Error('invalid biological evolution');
 }
 if(own(s,'biologicalForms')&&!rec(s.biologicalForms))throw Error('invalid biological forms');
 for(const [a,x] of Object.entries(s.biologicalForms??{})){
  const f=forms[x?.form],receipt=s.history?.[x?.receipt]?.result,t=s.targets[x?.targetId];
  if(!only(x,['form','receipt','targetId','revision'])||!own(forms,x.form)||!matches(s,a,f)||!id(x.receipt)||!Number.isSafeInteger(x.revision)||x.revision<1||x.revision>s.revision||t?.biologicalEvolution?.actor!==a||t.biologicalEvolution.form!==x.form||t.context.uses!==0||!receipt?.success||receipt.revision!==x.revision||receipt.evolution?.actor!==a||receipt.evolution?.form!==x.form||!eligible(s.actors[a],x.form)||!f.proofs.every(k=>proved(s,a,x.form,k)))throw Error('invalid biological evolution receipt');
 }
 if(own(s,'evolvedAbilities')&&!rec(s.evolvedAbilities))throw Error('invalid evolved abilities');
 for(const [a,x] of Object.entries(s.evolvedAbilities??{})){const f=forms[s.biologicalForms?.[a]?.form],receipt=s.history?.[x?.receipt]?.result;if(!f||!only(x,['receipt','at','readyAt'])||!id(x.receipt)||!Number.isSafeInteger(x.at)||x.at<0||x.at>s.time||x.readyAt!==x.at+f.ability.recovery||!Number.isSafeInteger(x.readyAt)||receipt?.evolvedAbility?.actor!==a||receipt.evolvedAbility.readyAt!==x.readyAt||receipt.evolvedAbility.form!==s.biologicalForms[a].form||receipt.combat?.kind!=='strike')throw Error('invalid evolved ability receipt');}
}
export function prepareEvolution(s,q,t){
 if(own(t.combat,'naturalForm')){const key=t.combat.naturalForm,f=forms[key],a=s.actors[q.actorId];if(t.context.actorId!==q.actorId||s.biologicalForms?.[q.actorId]?.form!==key||!matches(s,q.actorId,f))return {reason:'biological-capability'};if((s.evolvedAbilities?.[q.actorId]?.readyAt??0)>s.time)return {reason:'natural-recovery'};if(s.time>Number.MAX_SAFE_INTEGER-t.context.seconds-f.ability.recovery)return {reason:'overflow'};}
 const z=t.biologicalTrial??t.biologicalEvolution;if(!z)return null;const f=forms[z.form],a=s.actors[q.actorId];
 if(z.actor!==q.actorId||!matches(s,q.actorId,f)||!eligible(a,z.form)||own(s.biologicalForms,q.actorId)||s.lifecycles?.[q.actorId]?.death||a.living.health.hp<f.minimumHp)return {reason:'biological-capability'};
 if(t.biologicalTrial)return q.intent==='demonstrate'?null:{reason:'biological-capability'};
 if(q.intent!=='attempt'||!f.proofs.every(k=>proved(s,q.actorId,z.form,k))||a.living.health.maxHp>Number.MAX_SAFE_INTEGER-f.hp)return {reason:'biological-capability'};
 return null;
}
export function applyEvolution(s,q,t,success){
 if(!t.biologicalEvolution||!success||s.actors[q.actorId].living.health.hp===0||s.lifecycles?.[q.actorId]?.death)return null;
 const form=t.biologicalEvolution.form,f=forms[form],a=s.actors[q.actorId],before=a.living.health.maxHp;
 a.living=advanceHealth(a.living,before+f.hp);
 (s.biologicalForms??={})[q.actorId]={form,receipt:q.requestId,targetId:q.targetId,revision:s.revision};
 return {actor:q.actorId,form,name:f.name,maxHpDelta:f.hp,naturalAttackBonus:f.attack};
}
export function evolvedAttack(s,a,t){
 const form=s.biologicalForms?.[a]?.form,f=forms[form];
 return f&&s.actors[a].wildlife&&t.combat?.kind==='strike'&&!t.combat.naturalForm&&t.combat.damageKind==='kinetic'&&!t.combat.scaling&&!t.combat.weapon&&t.context?.actorId===a?f.attack:0;
}
export function applyEvolvedAbility(s,q,t,result){const key=t.combat?.naturalForm;if(!key||result.combat?.kind!=='strike')return;const f=forms[key],x={receipt:q.requestId,at:s.time,readyAt:s.time+f.ability.recovery};(s.evolvedAbilities??={})[q.actorId]=x;result.evolvedAbility={actor:q.actorId,form:key,name:f.ability.name,readyAt:x.readyAt};}
export function evolvedProtection(s,a,plan,success){const f=forms[s.biologicalForms?.[a]?.form],key=success?'onSuccess':'onFailure',x=plan?.[key];if(!f?.resistance||x?.damageKind!=='kinetic'||x.damage<=1)return {plan};const absorbed=Math.min(x.damage-1,Number(BigInt(x.damage)*BigInt(f.resistance)/100n));return absorbed?{plan:{...plan,[key]:{...x,damage:x.damage-absorbed}},report:{form:s.biologicalForms[a].form,absorbed}}:{plan};}
export function evolutionView(s,a){const x=s.biologicalForms?.[a],p=s.actors[a]?.wildlife?.potential;const aptitude=p?{biologicalPotential:{profile:p,possibleForms:[...potential[p].forms]}}:{};if(!x)return aptitude;const f=forms[x.form];return {...aptitude,biologicalForm:{id:x.form,name:f.name,naturalAttackBonus:f.attack,...(f.resistance?{kineticResistance:f.resistance}:{}),ability:{...f.ability,readyAt:s.evolvedAbilities?.[a]?.readyAt??0}}};}
