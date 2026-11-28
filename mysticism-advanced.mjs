import {sacredUses,mercyYield} from './mysticism-refinement.mjs';
import {mysticCapacityBonus,mysticHealing} from './mysticism-identity.mjs';
import {linkedSanctumAt} from './mysticism-apex.mjs';
// Candidate advanced Consecrations: consent-based miracles, shared domains and paid ministry.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const grade=m=>m?.proofs?.length??0,actor=(s,a)=>s.actors[a],mFor=(s,a)=>s.mysticism?.[a],siteFor=(s,k)=>s.mysticismSites?.[k];
const live=(s,a)=>!!actor(s,a)?.living&&actor(s,a).living.health.hp>0&&!s.lifecycles?.[a]?.death;
const same=(s,a,b)=>live(s,a)&&live(s,b)&&actor(s,a).location===actor(s,b).location;
const active=(x,s,n=0)=>!!x&&x.remaining>0&&x.until>s.time&&x.until-s.time>=n;
const siteMatches=(s,m,k)=>!!m&&siteFor(s,k)?.law===m.law&&siteFor(s,k)?.patron===m.patron;
export const advancedNames=['Miracle Working','Sacred Domain','Divine Mandate','Sacred Ministry'];
export const advancedPurposes=['miracle','domain','mandate','ministry'];
export const advancedKinds=['offer-miracle','accept-miracle','refuse-miracle','approve-ministry','perform-miracle','establish-domain','revoke-domain'];
export const advancedModes=['domain','mandate'];
export function withAdvancedMysticism(l){if(l.maxConsecration!==8||own(l,'advanced'))throw Error('invalid Mysticism advanced builder');return {...structuredClone(l),name:'Divine Mysticism advanced candidate',maxConsecration:12,advanced:{domainSeconds:480,domainUses:6,consentSeconds:120,heal:20}};}
export function validAdvancedLaw(l){return ![12,16,18].includes(l.maxConsecration)?!own(l,'advanced'):only(l.advanced,['domainSeconds','domainUses','consentSeconds','heal'])&&int(l.advanced.domainSeconds,10,3600)&&int(l.advanced.domainUses,1,20)&&int(l.advanced.consentSeconds,10,3600)&&int(l.advanced.heal,1,100)&&l.capacity>=16;}
const mission=(s,k)=>s.targets[k];
function miracleTarget(s,a,site,k,purpose){const t=mission(s,k),p=t?.mysticism;return p?.kind==='perform-miracle'&&p.site===site&&p.subject===a&&p.purpose===purpose;}
function mandateTarget(s,a,site,k){const t=mission(s,k);return t?.context?.actorId===a&&t.mysticismUse?.site===site&&t.mysticismUse?.mode==='mandate';}
const threshold={miracle:8,domain:9,mandate:10,ministry:11};
export function advancedPetition(s,a,m,l,p){return !!l?.advanced&&grade(m)>=threshold[p.purpose]&&siteMatches(s,m,p.site)&&(p.purpose==='domain'?!own(p,'mission'):p.purpose==='mandate'?mandateTarget(s,a,p.site,p.mission):miracleTarget(s,a,p.site,p.mission,p.purpose));}
export function validAdvancedRequest(s,a,r,m,l){return advancedPetition(s,a,m,l,r);}
function manager(s,a,o){const org=s.organisations?.[o],role=org?.roles?.[org?.members?.[a]?.role],c=role?.credential;return live(s,a)&&role?.permissions?.includes('treasury')&&(!c||actor(s,a).career?.[c.profession]?.qualifications?.includes(c.qualification));}
function validMissionDefinition(s,p){return p&&!!actor(s,p.subject)?.living&&!!actor(s,p.patient)?.living&&p.subject!==p.patient&&['miracle','ministry'].includes(p.purpose)&&(p.purpose==='ministry'?own(s.organisations,p.organisation)&&int(p.fee,1,1000000)&&own(s.economy?.balances,p.organisation)&&own(s.economy?.balances,p.subject):!own(p,'organisation')&&!own(p,'fee'));}
export function validAdvancedTarget(s,l,t,p,fields){if(!l.advanced)return false;const site=siteFor(s,p.site);
 if(p.kind==='perform-miracle')return fields(['site','subject','patient','purpose','organisation','fee'])&&validMissionDefinition(s,p)&&t.location===site.location;
 if(p.kind==='establish-domain')return fields(['site'])&&t.location===site.location;
 if(p.kind==='revoke-domain')return fields(['site','subject'])&&mFor(s,p.subject)?.law===p.law;
 const x=mission(s,p.mission)?.mysticism;return fields(['site','mission'])&&x?.kind==='perform-miracle'&&x.site===p.site&&validMissionDefinition(s,x)&&(p.kind!=='approve-ministry'||x.purpose==='ministry')&&t.location===site.location;
}
export function validAdvancedUse(s,p,t){return !!s.mysticismLaws?.[p.law]?.advanced&&advancedModes.includes(p.mode)&&t.location===siteFor(s,p.site)?.location;}
export function validAdvancedActor(s,a,m,l){const n=grade(m);if(!l.advanced)return !['miracle','domain','mandate','ministry','miracleOffer'].some(k=>own(m,k));
 const proof=(k,purpose)=>only(m[k],['site','mission'])&&siteMatches(s,m,m[k].site)&&miracleTarget(s,a,m[k].site,m[k].mission,purpose);
 if(n>=9?!proof('miracle','miracle'):own(m,'miracle'))return false;
 const d=m.domain;if(n>=10?(!only(d,['site','until','remaining'])||!siteMatches(s,m,d.site)||!int(d.until,1,MAX)||d.until-s.time>l.advanced.domainSeconds||!int(d.remaining,0,sacredUses(s,a,l,m,'domain',l.advanced.domainUses,mysticCapacityBonus(s,a,l,m,'sanctuary')))):own(m,'domain'))return false;
 if(n>=11?(!only(m.mandate,['site','mission'])||!siteMatches(s,m,m.mandate.site)||!mandateTarget(s,a,m.mandate.site,m.mandate.mission)):own(m,'mandate'))return false;
 if(n>=12?!proof('ministry','ministry'):own(m,'ministry'))return false;
 const o=m.miracleOffer;if(own(m,'miracleOffer')){const p=mission(s,o?.mission)?.mysticism;if(!only(o,['mission','status','until','manager'])||!p||!siteMatches(s,m,p.site)||!miracleTarget(s,a,p.site,o.mission,p.purpose)||n<threshold[p.purpose]||!['offered','accepted','refused','spent'].includes(o.status)||!int(o.until,1,MAX)||o.until-s.time>l.advanced.consentSeconds||own(o,'manager')&&(p.purpose!=='ministry'||!actor(s,o.manager)?.living))return false;}
 return true;
}
export function domainAt(s,k){return Object.entries(s.mysticism??{}).find(([,m])=>m.domain?.site===k&&active(m.domain,s));}
export function validateAdvancedWorld(s){const seen=new Set(Object.values(s.mysticism??{}).filter(m=>active(m.sanctification,s)).map(m=>m.sanctification.site));for(const m of Object.values(s.mysticism??{})){if(active(m.domain,s)){if(seen.has(m.domain.site))throw Error('overlapping Mysticism domain');seen.add(m.domain.site);}}}
export function prepareAdvanced(s,q,t,m,l,plan,spend,certain,approved){const a=q.actorId,p=plan.p,k=plan.kind,site=siteFor(s,p.site),bad={reason:'mysticism-capability'},seconds=plan.action.seconds;
 if(k==='revoke-domain'){const x=mFor(s,p.subject);return a===site?.patron&&x?.patron===a&&x.domain?.site===p.site&&active(x.domain,s)?certain({subject:p.subject}):bad;}
 if(['accept-miracle','refuse-miracle','approve-ministry'].includes(k)){const x=mission(s,p.mission)?.mysticism,o=mFor(s,x?.subject)?.miracleOffer;if(!x||o?.mission!==p.mission||!['offered','accepted'].includes(o.status)||o.until-s.time<seconds||!same(s,a,x.subject))return bad;
  if(k==='approve-ministry')return x.purpose==='ministry'&&a!==x.subject&&manager(s,a,x.organisation)&&!own(o,'manager')?certain({subject:x.subject}):bad;
  return a===x.patient&&(k==='refuse-miracle'||o.status==='offered')?certain({subject:x.subject}):bad;}
 if(!m||!l?.advanced||!siteMatches(s,m,p.site)||!live(s,site.patron)||!actor(s,a).knowledge.includes(site.fact))return bad;
 const n=grade(m),d=domainAt(s,p.site),req=s.mysticismRequests?.[a];
 if(k==='offer-miracle'){const x=mission(s,p.mission)?.mysticism,o=m.miracleOffer;return x&&miracleTarget(s,a,p.site,p.mission,x.purpose)&&n>=threshold[x.purpose]&&approved(x.purpose)&&req.mission===p.mission&&same(s,a,x.patient)&&(!o||o.until<=s.time||['refused','spent'].includes(o.status))&&s.time<=MAX-seconds-l.advanced.consentSeconds?{...plan,action:{...plan.action,cost:2}}:bad;}
 if(k==='perform-miracle'){const o=m.miracleOffer,h=actor(s,p.patient)?.living?.health,paid=p.purpose==='ministry';if(a!==p.subject||n<threshold[p.purpose]||!approved(p.purpose)||req.mission!==q.targetId||o?.mission!==q.targetId||o.status!=='accepted'||o.until-s.time<seconds||!same(s,a,p.patient)||h.hp>=h.maxHp)return bad;
  if(paid){if(!d||d[0]!==a||!active(m.domain,s,seconds)||!manager(s,o.manager,p.organisation)||s.economy.balances[p.organisation]<p.fee||!int(s.economy.balances[a],0,MAX-p.fee))return bad;}
  else if(m.sanctification?.site!==p.site||!active(m.sanctification,s,seconds))return bad;
  return spend(paid?16:12,{patient:p.patient,heal:Math.min(mercyYield(s,a,l,m,mysticHealing(s,a,l,m),paid?12:9),h.maxHp-h.hp),mission:q.targetId});}
 if(k==='establish-domain')return n>=9&&approved('domain')&&m.sanctification?.site===p.site&&active(m.sanctification,s,seconds)&&!d&&!linkedSanctumAt(s,p.site)&&!active(m.domain,s)&&s.time<=MAX-seconds-l.advanced.domainSeconds?spend(16):bad;
 if(t.mysticismUse?.mode&&t.context.actorId===a&&d&&live(s,d[0])&&active(d[1].domain,s,seconds)){
  if(p.mode==='domain')return n>=2?{...plan,kind:'use-domain',source:d[0],modifier:6}:bad;
  if(p.mode==='mandate')return n>=10&&d[0]===a&&approved('mandate')&&req.mission===q.targetId?spend(8,{kind:'use-mandate',source:a,modifier:8}):bad;
 }
 return bad;
}
export function applyAdvanced(s,q,plan,success,earn){const a=q.actorId,m=mFor(s,a),l=s.mysticismLaws?.[m?.law],{p,kind}=plan;
 if(kind==='use-domain'||kind==='use-mandate'){mFor(s,plan.source).domain.remaining-=plan.combatUses??1;if(kind==='use-mandate'){s.mysticismRequests[a].status='spent';if(success&&grade(m)===10){m.mandate={site:p.site,mission:q.targetId};earn(a,11);}}return;}
 if(kind==='perform-miracle'){const paid=p.purpose==='ministry';(paid?m.domain:m.sanctification).remaining--;m.miracleOffer.status='spent';s.mysticismRequests[a].status='spent';if(success){actor(s,p.patient).living.health.hp+=plan.heal;if(paid){s.economy.balances[p.organisation]-=p.fee;s.economy.balances[a]+=p.fee;}const n=paid?12:9;if(grade(m)===n-1){m[p.purpose]={site:p.site,mission:plan.mission};earn(a,n);}return {patient:p.patient,hpRestored:plan.heal,...(paid?{fee:p.fee}: {})};}return;}
 if(kind==='establish-domain')m.sanctification.remaining--;if(!success)return;
 if(kind==='offer-miracle')m.miracleOffer={mission:p.mission,status:'offered',until:s.time+l.advanced.consentSeconds};
 else if(kind==='accept-miracle'||kind==='refuse-miracle')mFor(s,plan.subject).miracleOffer.status=kind==='accept-miracle'?'accepted':'refused';
 else if(kind==='approve-ministry')mFor(s,plan.subject).miracleOffer.manager=a;
 else if(kind==='revoke-domain')mFor(s,plan.subject).domain.remaining=0;
 else if(kind==='establish-domain'){m.sanctification.remaining=0;m.domain={site:p.site,until:s.time+l.advanced.domainSeconds,remaining:sacredUses(s,a,l,m,'domain',l.advanced.domainUses,mysticCapacityBonus(s,a,l,m,'sanctuary'))};s.mysticismRequests[a].status='spent';earn(a,10);}
}
export function advancedView(s,a,m){const offers=Object.entries(s.mysticism??{}).filter(([,x])=>{const o=x.miracleOffer,p=mission(s,o?.mission)?.mysticism;return p?.patient===a&&o.until>s.time&&['offered','accepted'].includes(o.status);}).map(([source,x])=>({source,...x.miracleOffer}));const ministry=Object.entries(s.mysticism??{}).flatMap(([source,x])=>{const o=x.miracleOffer,p=mission(s,o?.mission)?.mysticism;return p?.purpose==='ministry'&&o.until>s.time&&['offered','accepted'].includes(o.status)&&!own(o,'manager')&&source!==a&&manager(s,a,p.organisation)?[{source,mission:o.mission,patient:p.patient,organisation:p.organisation,fee:p.fee,until:o.until}]:[];});return {...(m?.miracle?{miracle:{...m.miracle}}:{}),...(m?.domain?{domain:{...m.domain,active:active(m.domain,s)&&live(s,a)&&live(s,m.patron)}}:{}),...(m?.mandate?{mandate:{...m.mandate}}:{}),...(m?.ministry?{ministry:{...m.ministry}}:{}),...(m?.miracleOffer?{miracleOffer:{...m.miracleOffer}}:{}),...(offers.length?{incomingMiracles:offers}:{}),...(ministry.length?{incomingMinistry:ministry}:{})};}
