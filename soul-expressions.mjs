// Refined Supreme Soul expressions: no separate balance, copied soul or new rank.
import {evolved} from './soul-architecture.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),only=(o,ks)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>ks.includes(k));
const rank=m=>m.proofs.length,alive=(s,a)=>s.actors[a]?.living?.health.hp>0&&!s.lifecycles?.[a]?.death;
const eligible=(s,a,l,m,k,law)=>!!l.refinementLaw&&evolved(l,m,k,law)&&rank(m)>=l.traits[k].minimum&&s.actors[a].living.development?.constitutions.some(c=>c.id===k&&c.nativeLaw==='soul-v1'&&c.expression==='expressed');
const functional=m=>m.coherence>0&&m.integrity>0&&m.consciousness>0;
export const expressionKinds=['attune-resonance-ward','discharge-resonance','renew-cycle-anchor'];
const activeWard=(s,m,n=0)=>!!m.ward&&m.ward.until-s.time>=n;
const retained=(s,a,m,k)=>!!s.lifecycles?.[a]?.death&&m.origins?.[k]?.deathRevision===s.lifecycles[a].death.revision&&m.origins[k].location===s.actors[a].location&&!s.reincarnations?.[a]&&!Object.values(s.divinities??{}).some(d=>d.mortal===a);
export function validateExpressionTarget(l,p,t){const law=p.kind==='renew-cycle-anchor'?'cycle-renewal':'resonance-return';if(!l.refinementLaw||l.traits[p.subject]?.architecture?.law!==law||!only(p,['law','kind','seconds','cost','dc','su','subject'])||p.su!==(p.kind==='renew-cycle-anchor'?0:p.kind==='attune-resonance-ward'?12:4)||p.cost!==0||!only(t,['location','progress','soul']))throw Error('invalid refined Soul expression');}
export function validateExpressionState(l,m){if(!own(m,'resonanceWard'))return;const v=m.resonanceWard;if(!l.refinementLaw||!m.ward||!only(v,['trait','until','charge'])||v.until!==m.ward.until||!evolved(l,m,v.trait,'resonance-return')||!Number.isSafeInteger(v.charge)||v.charge<0||v.charge>l.traits[v.trait].gift.amount*rank(m))throw Error('invalid resonance ward state');}
export function expressionRetainedAction(s,q,t){const a=q.actorId,m=s.souls?.[a],l=s.soulLaws?.[m?.law],p=t.soul;return q.intent==='cultivate-soul'&&p?.kind==='renew-cycle-anchor'&&m?.law===p.law&&only(t,['location','progress','soul'])&&eligible(s,a,l,m,p.subject,'cycle-renewal')&&retained(s,a,m,p.subject)&&functional(m);}
export function prepareExpression(s,q,t,l,m,cap,max){const p=t.soul,a=q.actorId,bad={reason:'soul-capability'},g=l.traits[p.subject]?.gift;if(!functional(m)||!g)return bad;
 if(p.kind==='renew-cycle-anchor'){if(!expressionRetainedAction(s,q,t)||m.su>=cap&&m.coherence>=max)return bad;return m.essence<g.essence*2?{reason:'soul-essence'}:{essence:g.essence*2,suGain:Math.min(cap-m.su,g.amount*rank(m)),coherenceGain:Math.min(max-m.coherence,g.amount)};}
 if(!alive(s,a)||!eligible(s,a,l,m,p.subject,'resonance-return')||!activeWard(s,m,p.seconds))return bad;
 if(m.su<p.su)return {reason:'soul-units'};
 if(p.kind==='attune-resonance-ward')return !m.resonanceWard||m.resonanceWard.until!==m.ward.until?{essence:0}:bad;
 const v=m.resonanceWard;if(v?.trait!==p.subject||v.until!==m.ward.until||v.charge<=0||m.coherence>=max)return bad;
 return {essence:0,coherenceGain:Math.min(v.charge,max-m.coherence,g.amount*2)};}
export function applyExpression(m,p,plan,success){m.essence-=plan.essence;if(!success)return null;if(p.kind==='attune-resonance-ward'){m.resonanceWard={trait:p.subject,until:m.ward.until,charge:0};return {attuned:true,until:m.ward.until};}
 if(p.kind==='discharge-resonance'){m.resonanceWard.charge-=plan.coherenceGain;m.coherence+=plan.coherenceGain;return {coherenceRestored:plan.coherenceGain,charge:m.resonanceWard.charge};}
 m.su+=plan.suGain;m.coherence+=plan.coherenceGain;return {retained:true,suRestored:plan.suGain,coherenceRestored:plan.coherenceGain,essenceSpent:plan.essence};}
// A ward already paid for the absorbed damage. Store only a fraction of that actual absorption.
export function recordResonanceAbsorption(s,a,m,l,absorbed){const v=m.resonanceWard;if(!v||!eligible(s,a,l,m,v.trait,'resonance-return')||!activeWard(s,m)||v.until!==m.ward.until)return 0;const gain=Math.min(Math.floor(absorbed/2),l.traits[v.trait].gift.amount*rank(m)-v.charge);v.charge+=gain;return gain;}
export function soulExpressionView(s,a,l,m){if(!l.refinementLaw)return {};const v=m.resonanceWard;return {refinedExpressions:Object.keys(l.traits).flatMap(k=>eligible(s,a,l,m,k,'resonance-return')?[{trait:k,capability:'Resonance Ward',...(v?.trait===k?{charge:v.charge,capacity:l.traits[k].gift.amount*rank(m),active:activeWard(s,m)}:{})}]:eligible(s,a,l,m,k,'cycle-renewal')?[{trait:k,capability:'Cycle Anchor Renewal',available:retained(s,a,m,k)&&functional(m)}]:[])};}
