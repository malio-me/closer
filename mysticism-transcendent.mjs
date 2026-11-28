import {mysticConcordCost} from './mysticism-identity.mjs';
// Candidate final Consecrations: shared concord and patron-participatory theophany.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const grade=m=>m?.proofs?.length??0,actor=(s,a)=>s.actors[a],mFor=(s,a)=>s.mysticism?.[a],siteFor=(s,k)=>s.mysticismSites?.[k];
const live=(s,a)=>!!actor(s,a)?.living&&actor(s,a).living.health.hp>0&&!s.lifecycles?.[a]?.death;
const active=(x,s,n=0)=>!!x&&x.remaining>0&&x.until>s.time&&x.until-s.time>=n;
const matches=(s,m,k)=>!!m&&siteFor(s,k)?.law===m.law&&siteFor(s,k)?.patron===m.patron;
const known=(s,a,k)=>actor(s,a)?.knowledge.includes(siteFor(s,k)?.fact);
const target=(s,k)=>s.targets[k];
export const transcendentNames=['Transcendent Communion','Divine Theophany'];
export const transcendentPurposes=['concord','theophany'];
export const transcendentModes=['concord','theophany'];
export const transcendentKinds=['offer-concord','accept-concord','withdraw-concord','seal-theophany'];
export function withTranscendentMysticism(l){if(l.maxConsecration!==16||own(l,'transcendent'))throw Error('invalid Mysticism transcendent builder');return {...structuredClone(l),name:'Divine Mysticism complete candidate',maxConsecration:18,transcendent:{consentSeconds:120,partnerCharge:6,patronMana:4}};}
export function validTranscendentLaw(l){return l.maxConsecration!==18?!own(l,'transcendent'):only(l.transcendent,['consentSeconds','partnerCharge','patronMana'])&&int(l.transcendent.consentSeconds,10,3600)&&int(l.transcendent.partnerCharge,1,12)&&int(l.transcendent.patronMana,1,100)&&l.capacity>=18;}
function mission(s,a,k,id,mode){const t=target(s,id),p=t?.mysticismUse;return t?.context?.actorId===a&&p?.site===k&&p?.mode===mode;}
export function transcendentPetition(s,a,m,l,p){return !!l?.transcendent&&grade(m)>=(p.purpose==='concord'?16:17)&&matches(s,m,p.site)&&mission(s,a,p.site,p.mission,p.purpose);}
function linked(s,m,k,n=0){const z=m?.sanctum;return !!z&&!z.revoked&&z.site===k&&m.domain?.site===k&&active(m.domain,s,n)&&z.domainUntil===m.domain.until;}
function peerReady(s,m,b,k){const p=mFor(s,b),z=m.sanctum;return live(s,b)&&grade(p)>=2&&matches(s,p,k)&&known(s,b,z.destination)&&actor(s,b).location===siteFor(s,z.destination)?.location;}
export function validTranscendentTarget(s,l,t,p,fields){if(!l.transcendent)return false;const x=target(s,p.mission),u=x?.mysticismUse;return fields(['site','mission','partner'])&&u?.site===p.site&&transcendentModes.includes(u.mode)&&!!actor(s,p.partner)?.living&&p.partner!==x.context?.actorId&&p.partner!==siteFor(s,p.site)?.patron&&(p.kind!=='seal-theophany'||u.mode==='theophany')&&(p.kind==='offer-concord'?t.location===siteFor(s,p.site).location:true);}
export function validTranscendentUse(s,p,t){return !!s.mysticismLaws?.[p.law]?.transcendent&&transcendentModes.includes(p.mode)&&t.location===siteFor(s,p.site)?.location;}
export function validTranscendentActor(s,a,m,l){const n=grade(m);if(!l.transcendent)return !['concord','theophany','concordOffer'].some(k=>own(m,k));
 const proof=k=>only(m[k],['site','mission','partner'])&&matches(s,m,m[k].site)&&mission(s,a,m[k].site,m[k].mission,k)&&m[k].partner!==a&&!!actor(s,m[k].partner)?.living;
 if(n>=17?!proof('concord'):own(m,'concord'))return false;
 if(n>=18?!proof('theophany'):own(m,'theophany'))return false;
 const o=m.concordOffer;if(own(m,'concordOffer')){const p=target(s,o?.mission)?.mysticismUse;if(!only(o,['mission','partner','destination','domainUntil','until','status','sealed'])||!p||!transcendentPetition(s,a,m,l,{site:p.site,mission:o.mission,purpose:p.mode})||!matches(s,m,o.destination)||o.destination===p.site||!actor(s,o.partner)?.living||o.partner===a||o.partner===m.patron||!int(o.domainUntil,1,MAX)||!int(o.until,1,o.domainUntil)||o.until-s.time>l.transcendent.consentSeconds||!['offered','accepted','withdrawn','spent'].includes(o.status)||typeof o.sealed!=='boolean'||o.sealed&&p.mode!=='theophany')return false;}
 return true;
}
function offerActive(s,x,o,n){return !!o&&['offered','accepted'].includes(o.status)&&o.until>s.time&&o.until-s.time>=n&&linked(s,x,x.sanctum?.site,n)&&o.domainUntil===x.domain.until&&o.destination===x.sanctum.destination;}
export function prepareTranscendent(s,q,t,m,l,plan,spend,certain,approved){const a=q.actorId,p=plan.p,k=plan.kind,site=siteFor(s,p.site),bad={reason:'mysticism-capability'},seconds=plan.action.seconds;
 if(['accept-concord','withdraw-concord','seal-theophany'].includes(k)){const task=target(s,p.mission),source=task?.context?.actorId,x=mFor(s,source),o=x?.concordOffer,law=s.mysticismLaws?.[x?.law];if(!live(s,source)||!o||o.mission!==p.mission||o.partner!==p.partner||!offerActive(s,x,o,seconds))return bad;
  if(k==='withdraw-concord')return a===source||a===o.partner?certain({source}):bad;
  const r=s.mysticismRequests?.[source];if(!live(s,site.patron)||!peerReady(s,x,o.partner,p.site)||r?.site!==p.site||r.mission!==p.mission||r.purpose!==task.mysticismUse.mode||r.status!=='approved'||r.until-s.time<seconds)return bad;
  if(k==='accept-concord')return a===o.partner&&o.status==='offered'&&m?.charge>=law.transcendent.partnerCharge?{...certain({source}),charge:law.transcendent.partnerCharge}:bad;
  return a===site.patron&&own(s.divinities,a)&&task.mysticismUse.mode==='theophany'&&o.status==='accepted'&&!o.sealed&&r?.mission===p.mission&&r.status==='approved'&&r.until-s.time>=seconds?{...certain({source}),action:{...plan.action,dc:0,cost:law.transcendent.patronMana}}:bad;
 }
 if(!m||!l?.transcendent||!matches(s,m,p.site)||!known(s,a,p.site)||!live(s,site.patron))return bad;
 const r=s.mysticismRequests?.[a],o=m.concordOffer;
 if(k==='offer-concord'){const mode=target(s,p.mission)?.mysticismUse?.mode;return transcendentPurposes.includes(mode)&&transcendentPetition(s,a,m,l,{site:p.site,mission:p.mission,purpose:mode})&&approved(mode)&&r.mission===p.mission&&linked(s,m,p.site,seconds)&&m.domain.until-s.time>seconds&&peerReady(s,m,p.partner,p.site)&&p.partner!==a&&p.partner!==m.patron&&!offerActive(s,m,o,0)&&s.time<=MAX-seconds-l.transcendent.consentSeconds?{...plan,action:{...plan.action,cost:2}}:bad;}
 if(t.mysticismUse?.mode){const mode=p.mode;if(t.context.actorId!==a||!transcendentPetition(s,a,m,l,{site:p.site,mission:q.targetId,purpose:mode})||!approved(mode)||r.mission!==q.targetId||!offerActive(s,m,o,seconds)||o.mission!==q.targetId||o.status!=='accepted'||!peerReady(s,m,o.partner,p.site)||mode==='theophany'&&(!o.sealed||m.domain.remaining<2))return bad;
  return spend(mysticConcordCost(s,a,l,m,mode==='theophany'?18:16),{kind:'use-'+mode,modifier:mode==='theophany'?14:12,partner:o.partner,domainUses:mode==='theophany'?2:1});}
 return bad;
}
export function applyTranscendent(s,q,plan,success,earn){const a=q.actorId,m=mFor(s,a),l=s.mysticismLaws?.[m?.law],{p,kind}=plan;
 if(['use-concord','use-theophany'].includes(kind)){const mode=kind.slice(4),n=mode==='concord'?17:18;m.domain.remaining-=plan.domainUses;m.concordOffer.status='spent';s.mysticismRequests[a].status='spent';if(success&&grade(m)===n-1){m[mode]={site:p.site,mission:q.targetId,partner:plan.partner};earn(a,n);}return {partner:plan.partner,domainUses:plan.domainUses};}
 if(!success)return;
 if(kind==='offer-concord')m.concordOffer={mission:p.mission,partner:p.partner,destination:m.sanctum.destination,domainUntil:m.domain.until,until:Math.min(s.time+l.transcendent.consentSeconds,m.domain.until),status:'offered',sealed:false};
 else if(kind==='accept-concord')mFor(s,plan.source).concordOffer.status='accepted';
 else if(kind==='withdraw-concord')mFor(s,plan.source).concordOffer.status='withdrawn';
 else if(kind==='seal-theophany')mFor(s,plan.source).concordOffer.sealed=true;
}
export function transcendentView(s,a,m){const incoming=Object.entries(s.mysticism??{}).flatMap(([source,x])=>{const o=x.concordOffer,p=target(s,o?.mission)?.mysticismUse;return o&&offerActive(s,x,o,0)&&(o.partner===a||p?.mode==='theophany'&&x.patron===a&&o.status==='accepted'&&!o.sealed)?[{source,...o,mode:p.mode}]:[];});return {...(m?.concord?{concord:{...m.concord}}:{}),...(m?.theophany?{theophany:{...m.theophany}}:{}),...(m?.concordOffer?{concordOffer:{...m.concordOffer,active:offerActive(s,m,m.concordOffer,0)}}:{}),...(incoming.length?{incomingConcords:incoming}:{})};}
