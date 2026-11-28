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
 if(own(t,'runicUse')&&t.combat.damageKind==='magical'&&!t.runicUse?.relay)return 'runic';
 if(own(t,'dimensionalUse')&&t.combat.damageKind==='magical'&&['weave','fold'].includes(t.dimensionalUse?.application))return 'dimensional';
 if(own(t,'transmutationUse')&&t.combat.damageKind==='kinetic'&&t.transmutationUse?.application==='metamorphic')return 'transmutation';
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
 }else if(system==='soul'){
  const m=s.souls?.[a],p=plans.soulAccess,l=s.soulLaws?.[m?.law];
  if(!m||!l||!positive(p?.su)||!m.coherence||!m.integrity||!m.consciousness)return bad;
  const nodes=m.open.filter(k=>k.startsWith('node-')).length,anchors=m.open.filter(k=>k.startsWith('anchor-')).length;
  const grade=soulGrade(s,a,l,{kind:'study-resonance'})??baseGrade(s,a,'soul');
  const specialty=soulSpecialty(s,a,l,{kind:'study-resonance'});
  const structure=100n+5n*n(m.resonance)+4n*n(m.refinement)+n(nodes)+n(anchors)/2n+5n*n(Math.max(0,p.modifier))+2n*n(specialty);
  const condition=n(Math.min(100,m.coherence,m.integrity,m.consciousness));
  bonus=n(p.su)*structure*n(resonance[grade]??100)*condition/1000000n;
 }else if(system==='runic'){
  const u=t.runicUse,p=plans.runicUse,site=s.runicSites?.[u.site],artifact=s.runicArtifacts?.[u.site],pattern=s.runicPatterns?.[site?.pattern],l=s.runicLaws?.[pattern?.law];
  if(!p||p.site!==u.site||!artifact?.proven||!l||!site||(!site.portable&&site.location!==t.location))return bad;
  // A physical inscription delivers power, rather than the operator's cultivation rank.
  // Charge already routed by the native plan is counted once, never again as mana.
  const glyphs=pattern.glyphs.map(k=>l.glyphs[k]),roots=glyphs.filter(k=>k.kind==='root').length;
  const base=glyphs.reduce((v,g)=>v+g.mu-(g.discount??0),0),scale=l.maxOrder>=10?Math.ceil(t.context.seconds/2):1;
  const nominal=n(Math.max(1,base))*n(scale);
  const paid=p.apex?p.costs.reduce((v,x)=>v+n(x.charge),0n):n(p.cost)+n(p.charge)+n(p.donorCharge??0);
  if(paid<=0n)return bad;
  const energy=nominal>paid?nominal:paid;
  const material=l.materials[pattern.material],core=l.cores[pattern.core];
  const delivery=100n+2n*n(glyphs.reduce((v,g)=>v+g.load,0))+12n*n(roots-1)+n(material.tolerance)+n(core?.throughput??0)/2n;
  // Wear reduces delivery, but remains paid and validated by the existing artifact owner.
  const condition=50n+50n*n(artifact.integrity)/n(material.durability);
  bonus=energy*delivery*condition/10000n+2n*n(Math.max(0,p.modifier));
 }else if(system==='dimensional'){
  const u=t.dimensionalUse,p=plans.dimensional,m=s.dimensional?.[a],l=s.dimensionalLaws?.[m?.law];
  if(!m||!l||!p||p.kind!==u.application||!positive(p.sru)||!m.anchors.includes(u.anchor)||!m.integrity)return bad;
  const fold=u.application==='fold',count=g=>m.open.filter(k=>l.positions[k].group===g).length;
  const nominal=fold?7:5,energy=n(Math.max(p.sru,nominal+(u.authority?2:0)));
  const geometry=100n+8n*n(m.study[fold?'folding':'fabric']??0)+2n*n(count('pathway'))+n(count('junction'))/2n+n(count('boundary'))/2n+(fold?20n:0n);
  const integrity=50n+50n*n(m.integrity)/n(l.integrity),stability=100n-50n*n(m.strain)/n(l.strain);
  bonus=energy*geometry*integrity*stability/1000000n+2n*n(Math.max(0,p.modifier));
 }else if(system==='transmutation'){
  const p=plans.transmutation,m=s.transmutation?.[a],l=s.transmutationLaws?.[m?.law],h=s.actors[a].living.health;
  // This is self-directed physical amplification. It never rewrites the victim's
  // biology, claims treatment consent or activates a form without its native action.
  if(!m||!l||!p?.metamorph||!positive(p.gcu)||!positive(p.metabolic)||!['resilience','endurance'].includes(m.form?.kind))return bad;
  const resilience=m.form.kind==='resilience',axes=resilience?['skeletal','muscular']:['circulatory','respiratory'];
  const formed=m.open.filter(k=>axes.includes(l.positions[k].axis)).length;
  const reinforcement=100n+3n*n(formed)+8n*n(m.study.modification??0)+6n*n(m.study.metamorphosis??0)+(resilience?40n:10n);
  const condition=50n+50n*n(h.hp)/n(h.maxHp),regulation=100n-50n*n(m.strain)/n(l.strain);
  const energy=n(Math.max(6,p.gcu))+2n*n(p.metabolic);
  bonus=energy*reinforcement*condition*regulation/1000000n+2n*n(Math.max(0,p.modifier));
 }
 const total=n(t.combat.damage)+bonus;
 if(total>max||bonus>max)return {reason:'overflow'};
 return {system,bonus:Number(bonus),potentialDamage:Number(total)};
}
