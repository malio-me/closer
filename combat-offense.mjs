// Native offensive output is a pre-action calculation, not a second attack or resource owner.
import {aptitudeGrade as martialGrade} from './martial-identity.mjs';
import {aptitudeGrade as soulGrade,soulSpecialty} from './soul-identity.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const baseGrade=(s,a,discipline)=>s.actors[a].living.development?.potential.find(g=>g.disciplines.includes(discipline))?.profile??'F';
const motor={F:100,E:108,D:118,C:132,B:150,A:175,S:210,SS:260};
const resonance={F:100,E:105,D:112,C:125,B:145,A:170,S:205,SS:250};
const forms=['projection','incarnation','split','domain','world','primordial'];
const max=BigInt(Number.MAX_SAFE_INTEGER),n=BigInt,positive=x=>Number.isSafeInteger(x)&&x>0;
// A registered application explicitly authorizes its offensive use; mere perception
// or remote/knowledge-only access is not a local spiritual attack.
export function offensiveSystem(t){
 if(t.combat?.scaling!=='native')return null;
 if((own(t,'martialUse')||own(t,'martialIntentUse'))&&t.combat.damageKind==='kinetic')return 'martial';
 if(own(t,'arcaneUse')&&t.combat.damageKind==='magical')return 'arcane';
 if(own(t,'soulAccess')&&t.combat.damageKind==='spiritual'&&forms.includes(t.soulAccess?.form))return 'soul';
 return null;
}
export function nativeOffense(s,a,t,plans={}){
 const system=offensiveSystem(t),bad={reason:'combat-native-capability'};
 if(!system)return bad;
 let bonus;
 if(system==='martial'){
  const m=s.martial?.[a],p=plans.technique,l=s.martialLaws?.[m?.law],u=t.martialUse;
  if(!m?.awake||!l||!positive(p?.cost)||(u?p.technique!==u.technique||!m.depth?.techniques[u.technique]?.proven:p.intent!==t.martialIntentUse.domain||!m.high?.intent))return bad;
  const nominal=u?s.martialTechniques[u.technique].vitalCost:s.martialHigh[m.law].intent.cost;
  const refined=Object.entries(m.depth?.refined??{}).filter(([k,v])=>v===l.depth?.refinement[k]).length;
  // Open conduits, completed tempering and actual formed reservoirs improve delivery.
  const structure=100+Math.min(400,m.open.length*2+refined*5+(m.depth?.sea?25:0)+(m.mc01?.chambers.length??0)*10+(m.mc01?.core?40:0));
  const grade=martialGrade(s,a,{kind:'study-technique'})??baseGrade(s,a,'martial');
  bonus=n(Math.max(nominal,p.cost))*n(structure)*n(motor[grade]??100)/10000n+2n*n(Math.max(0,p.modifier));
 }else if(system==='arcane'){
  const m=s.arcane?.[a],p=plans.arcaneUse,l=s.arcaneLaws?.[m?.law],spell=s.arcaneSpells?.[t.arcaneUse.spell];
  if(!m||!l||!spell||p?.spell!==t.arcaneUse.spell||!m.spells[p.spell]?.proven||!positive(p.cost))return bad;
  const components=spell.components.map(k=>l.principles[k]),nominal=components.reduce((v,k)=>v+n(k.mu),0n),complexity=components.reduce((v,k)=>v+k.complexity,0);
  const efficiency=100n+3n*n(l.control[m.circle])+n(l.throughput[m.circle])/4n+5n*n(complexity);
  // Economy/identity discounts preserve the woven spell's output; a stronger paid
  // manifestation can exceed nominal formula energy. Precision contributes separately.
  const energy=nominal>n(p.cost)?nominal:n(p.cost);
  bonus=energy*efficiency/100n+2n*n(Math.max(0,p.modifier));
 }else{
  const m=s.souls?.[a],p=plans.soulAccess,l=s.soulLaws?.[m?.law];
  if(!m||!l||!positive(p?.su)||!m.coherence||!m.integrity||!m.consciousness)return bad;
  const nodes=m.open.filter(k=>k.startsWith('node-')).length,anchors=m.open.filter(k=>k.startsWith('anchor-')).length;
  const grade=soulGrade(s,a,l,{kind:'study-resonance'})??baseGrade(s,a,'soul');
  const specialty=soulSpecialty(s,a,l,{kind:'study-resonance'});
  const structure=100n+5n*n(m.resonance)+4n*n(m.refinement)+n(nodes)+n(anchors)/2n+5n*n(Math.max(0,p.modifier))+2n*n(specialty);
  const condition=n(Math.min(100,m.coherence,m.integrity,m.consciousness));
  bonus=n(p.su)*structure*n(resonance[grade]??100)*condition/1000000n;
 }
 const total=n(t.combat.damage)+bonus;
 if(total>max||bonus>max)return {reason:'overflow'};
 return {system,bonus:Number(bonus),potentialDamage:Number(total)};
}
