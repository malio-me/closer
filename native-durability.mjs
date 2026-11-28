// Refined physical and spiritual anatomy is not another HP pool.
// This final intrinsic resistance is applied to combat impacts only, after
// existing typed active protections, never to cultivation trials or training.
import {mcRealm} from './martial-mc01.mjs';
const int=x=>Number.isSafeInteger(x)&&x>=0;
const profiles={F:100,E:110,D:125,C:145,B:170,A:200,S:250,SS:300};
const potential=(s,a,f,b)=>{const v=s.actors[a]?.living?.development?.potential??[];return profiles[v.find(x=>x.disciplines.includes(f))?.profile??v.find(x=>x.disciplines.includes(b))?.profile]??100;};
const expressed=(s,a,native)=>(s.actors[a]?.living?.development?.constitutions??[]).filter(c=>c.nativeLaw===native&&c.expression==='expressed');
function martialStructure(s,a){
 const m=s.martial?.[a],l=s.martialLaws?.[m?.law];
 if(!l?.refinementLaw||!m.mc01||!m.awake)return 0;
 const realm=mcRealm(m);
 if(realm<15)return 0;
 // Golden Body already has its own base protection. This is the additional
 // integrated anatomy beyond that stage, not a second copy of the base gift.
 const extra=realm-15;
 const specialty=Math.max(0,...expressed(s,a,'martial-v1').map(c=>{
  const t=l.traits?.[c.id];
  return t?.resistance?.kind==='kinetic'?(t.resistance.amount??0)*extra:0;
 }));
 return Math.floor((extra*(extra+3)*2+specialty)*potential(s,a,'martial-physical-architecture','martial')/100);
}
function soulStructure(s,a){
 const m=s.souls?.[a],l=s.soulLaws?.[m?.law],rank=m?.proofs?.length??0;
 if(!l?.refinementLaw||rank<9||!m.coherence||!m.integrity||!m.consciousness)return 0;
 const extra=rank-8,anchors=(m.open??[]).filter(k=>k.startsWith('anchor-')).length;
 const heritage=Math.max(0,...expressed(s,a,'soul-v1').map(c=>{
  const t=l.traits?.[c.id];return t?.specialties?.['spiritual-adaptation']??t?.specialties?.['adaptation']??t?.specialties?.['soul-adaptation']??0;
 }));
 const stability=Math.min(100,m.coherence,m.integrity,m.consciousness);
 return Math.floor((extra*(extra+1)+Math.floor(anchors/6)+heritage)*potential(s,a,'soul-spiritual-adaptation','soul')*stability/10000);
}
export function intrinsicDurability(s,a){
 return {kinetic:martialStructure(s,a),spiritual:soulStructure(s,a)};
}
export function applyIntrinsicDurability(s,a,t,plan,success){
 const k=success?'onSuccess':'onFailure',e=plan?.[k];
 if(!t.combatImpact||!e?.damage||!s.actors[a]?.living?.health.hp)return {plan};
 const resistance=intrinsicDurability(s,a)[e.damageKind]??0;
 if(!int(resistance)||!resistance)return {plan};
 const absorbed=Math.min(e.damage,resistance),damage=e.damage-absorbed;
 // An attack that barely exceeds intrinsic resistance cannot force the
 // scenario's injury tag through fully integrated anatomy.
 const injuryPrevented=!!e.injury&&damage<=Math.floor(resistance/4);
 return {plan:{...plan,[k]:{...e,damage,...(!damage?{fatal:false}:{}),...(!damage||injuryPrevented?{injury:undefined}:{})}},report:{system:e.damageKind==='kinetic'?'martial':'soul',absorbed,...(injuryPrevented?{injuryPrevented:true}:{})}};
}
// High-grade paid wards can fully intercept sufficiently weak channel-matched
// output. Use remaining funded capacity, not total theoretical capacity.
export function fundedInterception(damage,percent,funded,advanced){
 if(!int(damage)||!damage||!int(funded)||!funded)return 0;
 const d=BigInt(damage),f=BigInt(funded),base=BigInt(percent);
 let fraction=base;
 if(advanced){
  const relative=f*100n/d;
  if(relative>=300n)fraction=100n;
  else if(relative>100n)fraction=base+(100n-base)*(relative-100n)/200n;
 }
 const absorption=d*fraction/100n,limit=advanced?d:d-1n;
 return Number([absorption,f,limit].reduce((a,b)=>a<b?a:b));
}
