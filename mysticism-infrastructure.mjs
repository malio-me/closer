import {mercyYield} from './mysticism-refinement.mjs';
import {hasCredential} from './professions.mjs';
import {mysticHealing} from './mysticism-identity.mjs';
// Persistent temple charter, contributed sacred charge and independently funded patient services.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,MAX=Number.MAX_SAFE_INTEGER,id=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!['__proto__','constructor','prototype'].includes(k);
const actor=(s,a)=>s.actors[a],mFor=(s,a)=>s.mysticism?.[a],rank=(s,a)=>mFor(s,a)?.proofs.length??0,site=(s,k)=>s.mysticismSites?.[k],temple=(s,k)=>s.mysticismTemples?.[k],service=(s,k)=>s.mysticismServices?.[k];
const live=(s,a)=>!!actor(s,a)?.living&&actor(s,a).living.health.hp>0&&!s.lifecycles?.[a]?.death,known=(s,a,f)=>actor(s,a)?.knowledge.includes(f),local=(s,a,k)=>live(s,a)&&actor(s,a).location===site(s,k)?.location;
const credential=(s,c)=>only(c,['profession','qualification'])&&s.economy?.professions?.[c.profession]?.qualifications.includes(c.qualification);
const qualified=(s,a,c)=>!!actor(s,a)&&hasCredential(actor(s,a),c);
const role=(s,a,o)=>s.organisations?.[o]?.roles?.[s.organisations[o].members?.[a]?.role];
const manager=(s,a,o)=>live(s,a)&&role(s,a,o)?.permissions.includes('treasury')&&(!role(s,a,o).credential||qualified(s,a,role(s,a,o).credential));
const faithful=(s,a,k,n)=>rank(s,a)>=n&&mFor(s,a).law===site(s,k).law&&mFor(s,a).patron===site(s,k).patron;
const staff=(s,a,k,n)=>local(s,a,k)&&faithful(s,a,k,n)&&known(s,a,site(s,k).fact)&&!!role(s,a,temple(s,k).organisation)&&qualified(s,a,temple(s,k).credential)&&(!role(s,a,temple(s,k).organisation).credential||qualified(s,a,role(s,a,temple(s,k).organisation).credential));
const working=(s,k)=>temple(s,k)?.charter?.active===true&&live(s,site(s,k).patron);
const minimum=z=>z.kind==='heal'?9:13,draw=z=>z.kind==='heal'?12:16;
export const infrastructurePurposes=['temple-charter','temple-service'];
export const infrastructureKinds=['commission-temple','suspend-temple','contribute-temple','offer-temple-service','accept-temple-service','fund-temple-service','cancel-temple-service','deliver-temple-service'];
export function withMysticismInfrastructure(l){if(l.maxConsecration!==18||own(l,'infrastructure'))throw Error('invalid Mysticism infrastructure builder');return {...structuredClone(l),infrastructure:{consentSeconds:180}};}
export function validInfrastructureLaw(l){return !own(l,'infrastructure')||l.maxConsecration===18&&only(l.infrastructure,['consentSeconds'])&&int(l.infrastructure.consentSeconds,10,3600);}
export function registerMysticismInfrastructure(s,inputs){for(const [key,state] of [['mysticismTemples','charter'],['mysticismServices','state']])for(const [k,v] of Object.entries(inputs[key]??{})){const d=s[key]??={};if(!id(k)||own(d,k)||own(v,state))throw Error('invalid Mysticism infrastructure registration');d[k]=structuredClone(v);}}
export function validateMysticismInfrastructure(s){for(const key of ['mysticismTemples','mysticismServices'])if(own(s,key)&&!rec(s[key]))throw Error('invalid Mysticism infrastructure registry');
 for(const [k,d] of Object.entries(s.mysticismTemples??{})){const v=site(s,k),c=d?.charter;if(!id(k)||!only(d,['organisation','credential','capacity','charter'])||!s.mysticismLaws?.[v?.law]?.infrastructure||!own(s.organisations,d.organisation)||!own(s.economy?.balances,d.organisation)||!credential(s,d.credential)||!int(d.capacity,16,1000)||own(d,'charter')&&(!only(c,['by','at','active','reserve'])||!faithful(s,c.by,k,8)||!int(c.at,1,s.time)||typeof c.active!=='boolean'||!int(c.reserve,0,d.capacity)))throw Error('invalid Mysticism temple');}
 for(const [k,z] of Object.entries(s.mysticismServices??{})){const d=temple(s,z?.site),v=site(s,z?.site),st=z?.state,l=s.mysticismLaws?.[v?.law];if(!id(k)||!only(z,['site','provider','patient','fact','kind','injury','fee','state'])||!d||!s.world?.entities?.[k]||s.world.facts[z.fact]?.entityId!==k||s.world.facts[z.fact].kind!=='fact'||!actor(s,z.provider)?.living||!actor(s,z.patient)?.living||z.provider===z.patient||!own(s.economy?.balances,z.provider)||!['heal','injury'].includes(z.kind)||(z.kind==='injury'?!id(z.injury):own(z,'injury'))||!int(z.fee,1,1000000)||own(z,'state')&&(!only(st,['status','until','charteredAt','funder'])||!d.charter||!int(st.charteredAt,1,d.charter.at)||!int(st.until,st.charteredAt,MAX)||st.until-s.time>l.infrastructure.consentSeconds||!['offered','accepted','cancelled','completed','failed'].includes(st.status)||!faithful(s,z.provider,z.site,minimum(z))||['completed','failed'].includes(st.status)&&!own(st,'funder')||own(st,'funder')&&(!actor(s,st.funder)?.living||st.funder===z.provider)))throw Error('invalid Mysticism temple service');}
}
export function infrastructurePetition(s,a,m,l,p){const x=s.targets[p.mission]?.mysticism,d=temple(s,p.site);if(!l?.infrastructure||!d||!faithful(s,a,p.site,p.purpose==='temple-charter'?8:9)||x?.site!==p.site)return false;if(p.purpose==='temple-charter')return x.kind==='commission-temple';const z=service(s,x.subject);return x.kind==='deliver-temple-service'&&z?.site===p.site&&z.provider===a&&rank(s,a)>=minimum(z);}
export function validInfrastructureTarget(s,l,t,p,fields){if(!l.infrastructure||!temple(s,p.site))return false;if(p.kind==='suspend-temple')return fields(['site']);if(t.location!==site(s,p.site).location)return false;if(p.kind==='commission-temple')return fields(['site']);if(p.kind==='contribute-temple')return fields(['site','amount'])&&int(p.amount,1,18);return fields(['site','subject'])&&service(s,p.subject)?.site===p.site;}
function pending(s,z,n){const c=temple(s,z.site).charter,st=z.state;return working(s,z.site)&&!!st&&['offered','accepted'].includes(st.status)&&st.charteredAt===c.at&&st.until>s.time&&st.until-s.time>=n;}
function need(s,z){const h=actor(s,z.patient).living.health;return z.kind==='heal'?h.hp<h.maxHp:h.injuries.some(i=>i.id===z.injury);}
export function prepareInfrastructure(s,q,t,m,l,plan,spend,certain,approved){const a=q.actorId,p=plan.p,k=plan.kind,d=temple(s,p.site),v=site(s,p.site),bad={reason:'mysticism-capability'},seconds=plan.action.seconds,c=d?.charter; if(!d)return bad;const req=s.mysticismRequests?.[a];
 if(k==='suspend-temple')return a===v.patron&&c?.active?certain({}):bad;
 if(k==='commission-temple')return !c?.active&&staff(s,a,p.site,8)&&manager(s,a,d.organisation)&&live(s,v.patron)&&approved('temple-charter')&&req.mission===q.targetId?spend(12):bad;
 if(k==='contribute-temple')return working(s,p.site)&&staff(s,a,p.site,2)&&p.amount<=d.capacity-c.reserve?spend(p.amount,{action:{...plan.action,dc:0}}):bad;
 const z=service(s,p.subject);if(!z)return bad;const st=z.state,provider=z.provider,patient=z.patient,law=s.mysticismLaws[v.law],end=s.time+seconds,balances=s.economy.balances;
 const aware=x=>known(s,x,z.fact)&&known(s,x,v.fact),ready=()=>working(s,p.site)&&staff(s,provider,p.site,minimum(z))&&local(s,patient,p.site)&&aware(provider)&&aware(patient)&&need(s,z);
 if(k==='cancel-temple-service')return pending(s,z,seconds)&&(a===provider||a===patient||a===st.funder)?certain({}):bad;
 if(k==='offer-temple-service')return a===provider&&!st&&ready()&&approved('temple-service')&&s.targets[req.mission]?.mysticism?.subject===p.subject&&end<=MAX-law.infrastructure.consentSeconds?{...plan,action:{...plan.action,cost:2}}:bad;
 if(!pending(s,z,seconds)||!ready()||!aware(a))return bad;
 if(k==='accept-temple-service')return a===patient&&st.status==='offered'?certain({}):bad;
 if(k==='fund-temple-service')return a!==provider&&!own(st,'funder')&&manager(s,a,d.organisation)&&local(s,a,p.site)&&balances[d.organisation]>=z.fee?certain({funder:a}):bad;
 if(k==='deliver-temple-service')return a===provider&&st.status==='accepted'&&manager(s,st.funder,d.organisation)&&approved('temple-service')&&req.mission===q.targetId&&c.reserve>=draw(z)&&balances[d.organisation]>=z.fee&&int(balances[a],0,MAX-z.fee)?spend(4,{reserve:draw(z),heal:z.kind==='heal'?Math.min(mercyYield(s,a,l,m,mysticHealing(s,a,l,m),9),actor(s,patient).living.health.maxHp-actor(s,patient).living.health.hp):0}):bad;
 return bad;
}
export function applyInfrastructure(s,q,plan,success){const a=q.actorId,{p,kind}=plan,d=temple(s,p.site),z=service(s,p.subject);if(kind==='deliver-temple-service'){d.charter.reserve-=plan.reserve;z.state.status=success?'completed':'failed';s.mysticismRequests[a].status='spent';if(!success)return {service:p.subject,reserveSpent:plan.reserve};const h=actor(s,z.patient).living.health;if(z.kind==='heal')h.hp+=plan.heal;else h.injuries=h.injuries.filter(i=>i.id!==z.injury);s.economy.balances[d.organisation]-=z.fee;s.economy.balances[a]+=z.fee;return {service:p.subject,patient:z.patient,reserveSpent:plan.reserve,fee:z.fee,...(z.kind==='heal'?{hpRestored:plan.heal}:{treatedInjury:z.injury})};}
 if(!success)return {};
 if(kind==='commission-temple'){d.charter={by:a,at:s.time,active:true,reserve:d.charter?.reserve??0};s.mysticismRequests[a].status='spent';}
 else if(kind==='suspend-temple')d.charter.active=false;
 else if(kind==='contribute-temple')d.charter.reserve+=p.amount;
 else if(kind==='offer-temple-service')z.state={status:'offered',until:s.time+s.mysticismLaws[site(s,p.site).law].infrastructure.consentSeconds,charteredAt:d.charter.at};
 else if(kind==='accept-temple-service')z.state.status='accepted';
 else if(kind==='fund-temple-service')z.state.funder=a;
 else if(kind==='cancel-temple-service')z.state.status='cancelled';
 return {site:p.site,...(z?{service:p.subject,status:z.state.status}:{reserve:d.charter.reserve,active:d.charter.active})};
}
export function infrastructureView(s,a){const temples=Object.entries(s.mysticismTemples??{}).filter(([k])=>known(s,a,site(s,k).fact)).map(([id,d])=>({id,organisation:d.organisation,active:working(s,id),...(actor(s,a)&& (a===site(s,id).patron||role(s,a,d.organisation))?{capacity:d.capacity,reserve:d.charter?.reserve??0}:{})}));const services=Object.entries(s.mysticismServices??{}).filter(([,z])=>known(s,a,z.fact)&&([z.provider,z.patient,z.state?.funder].includes(a)||manager(s,a,temple(s,z.site).organisation))).map(([id,z])=>({id,...structuredClone(z),active:pending(s,z,0)}));return {...(temples.length?{mysticTemples:temples}:{}),...(services.length?{mysticServices:services}:{})};}
