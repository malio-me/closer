// Distinct biological morphs, not a shared cultivation ladder. Wildlife
// retains the original species, actor, ecological reservation and history.
import {advanceHealth} from './living-actor.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,k)=>rec(o)&&Object.keys(o).every(x=>k.includes(x)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const forms={
 'prismatic-glasswing':{species:'species-glasswing',name:'Prismatic Glasswing',proofs:['wing-load','scale-resonance'],hp:24,attack:5,minimumHp:50,cost:12,seconds:900},
 'rimefang':{species:'species-frostmaw',name:'Rimefang Wolf',proofs:['cold-endurance','predatory-control'],hp:18,attack:4,minimumHp:45,cost:10,seconds:600}
};
export const biologicalForm=id=>own(forms,id)?structuredClone(forms[id]):undefined;
const matches=(s,a,f)=>s.actors[a]?.wildlife?.species===f.species&&s.actors[a]?.living?.origin==='wildlife';
const proved=(s,a,key,cap)=>s.actors[a].living.evidence?.some(x=>x.kind==='demonstrate'&&x.law==='guided-practice-v1'&&x.discipline==='biology-'+key&&x.capability===cap&&s.targets[x.targetId]?.biologicalTrial?.actor===a&&s.targets[x.targetId]?.biologicalTrial?.form===key);
export function validateEvolution(s){
 for(const [target,t] of Object.entries(s.targets)){
  if(!own(t,'biologicalTrial')&&!own(t,'biologicalEvolution'))continue;
  const trial=own(t,'biologicalTrial'),z=t[trial?'biologicalTrial':'biologicalEvolution'],f=forms[z?.form];
  if(!only(z,['actor','form'])||!id(z.actor)||!own(forms,z.form)||!matches(s,z.actor,f)||own(t,trial?'biologicalEvolution':'biologicalTrial')||['combat','goods','ascension','opportunity','nativePractice','healthCare','travel','profession','social','martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism','godhood','patronage'].some(k=>own(t,k)))throw Error('invalid biological target');
  if(trial){const p=t.nativeChallenge;if(!p||t.context||p.kind!=='demonstrate'||p.discipline!=='biology-'+z.form||!f.proofs.includes(p.capability)||p.cost<2||p.minimumCP!==0||!t.physical?.onFailure?.damage)throw Error('invalid biological trial');}
  else if(t.nativeChallenge||t.context?.actorId!==z.actor||t.context.cost!==f.cost||t.context.seconds!==f.seconds||t.context.uses>1||t.context.successFacts.length||!t.physical?.onFailure?.damage)throw Error('invalid biological evolution');
 }
 if(own(s,'biologicalForms')&&!rec(s.biologicalForms))throw Error('invalid biological forms');
 for(const [a,x] of Object.entries(s.biologicalForms??{})){
  const f=forms[x?.form],receipt=s.history?.[x?.receipt]?.result,t=s.targets[x?.targetId];
  if(!only(x,['form','receipt','targetId','revision'])||!own(forms,x.form)||!matches(s,a,f)||!id(x.receipt)||!Number.isSafeInteger(x.revision)||x.revision<1||x.revision>s.revision||t?.biologicalEvolution?.actor!==a||t.biologicalEvolution.form!==x.form||t.context.uses!==0||!receipt?.success||receipt.revision!==x.revision||receipt.evolution?.actor!==a||receipt.evolution?.form!==x.form||!f.proofs.every(k=>proved(s,a,x.form,k)))throw Error('invalid biological evolution receipt');
 }
}
export function prepareEvolution(s,q,t){
 const z=t.biologicalTrial??t.biologicalEvolution;if(!z)return null;const f=forms[z.form],a=s.actors[q.actorId];
 if(z.actor!==q.actorId||!matches(s,q.actorId,f)||own(s.biologicalForms,q.actorId)||s.lifecycles?.[q.actorId]?.death||a.living.health.hp<f.minimumHp)return {reason:'biological-capability'};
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
 return f&&s.actors[a].wildlife&&t.combat?.kind==='strike'&&t.combat.damageKind==='kinetic'&&!t.combat.scaling&&!t.combat.weapon&&t.context?.actorId===a?f.attack:0;
}
export function evolutionView(s,a){const x=s.biologicalForms?.[a];if(!x)return {};const f=forms[x.form];return {biologicalForm:{id:x.form,name:f.name,naturalAttackBonus:f.attack}};}
