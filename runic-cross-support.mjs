// Native interoperability: installed, prepaid support, never native capability or progression ownership.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const specs={
 'arcane-focus':{roots:['regulate-energy','synchronize'],target:'arcaneUse'},
 'martial-balance':{roots:['balance','align'],target:'martialUse'},
 'soul-clarity':{roots:['detect','identify'],target:'soulAccess'},
 'professional-precision':{roots:['measure','compare'],target:'profession'}
};
export function withRunicCrossSupport(l){if(l.maxOrder!==16||l.infrastructure!==true||own(l,'crossSupport'))throw Error('invalid Runic cross-support builder');return {...structuredClone(l),crossSupport:true};}
export const isNativeSupport=app=>own(specs,app);
export function supportsNativeService(l,p,app){return l.crossSupport===true&&isNativeSupport(app)&&p.glyphs.some(k=>l.glyphs[k].kind==='root'&&specs[app].roots.includes(l.glyphs[k].application));}
const nativeFields=['runic','runicUse','arcane','arcaneUse','martial','martialUse','martialIntentUse','martialAccess','soul','soulAccess','nativePractice','nativeChallenge','healthCare','social','travel','profession','organisation','political','estate','ascension','goods','physical','formationAccess'];
export function validNativeSupportTarget(t,u){
 if(!isNativeSupport(u.application)||u.price!==0||u.units!==1)return false;
 const field=u.application==='professional-precision'&&own(t,'goods')?'goods':specs[u.application].target,v=t[field];
 if(!v||nativeFields.some(k=>k!==field&&own(t,k)))return false;
 if(field==='profession')return v.kind==='work'&&!own(t,'context');
 if(field==='goods')return v.kind==='craft'&&!own(t,'context');
 if(!t.context)return false;
 if(field==='arcaneUse')return !['field','manifestation','origin'].some(k=>own(v,k));
 if(field==='soulAccess')return !own(v,'form')&&!own(v,'trait');
 return true;
}
// Native preparation has already succeeded. Only transform the fresh action plan; no mutation of state.
export function prepareNativeSupport(s,q,t,utility,plans){
 if(!utility||!isNativeSupport(utility.application))return null;
 if(!validNativeSupportTarget(t,t.utilityAccess))return {reason:'utility-unavailable'};
 const app=utility.application,a=s.actors[q.actorId];
 if(app==='arcane-focus'){
  const p=plans.arcaneUse;if(!p||p.reason||!Number.isSafeInteger(p.cost)||p.cost<1||a.mana<p.cost)return {reason:'resource'};
  const saved=Math.min(3,Math.floor(p.cost/3),p.cost-1);
  return {application:app,manaSaved:saved,arcaneCost:p.cost-saved,modifier:0};
 }
 if(app==='martial-balance'){
  const p=plans.technique;if(!p||p.reason||p.technique!==t.martialUse.technique||!Number.isSafeInteger(p.cost)||p.cost<1||!(s.martial?.[q.actorId]?.vital>=p.cost))return {reason:'vital-force'};
  const saved=Math.min(2,Math.floor(p.cost/3),p.cost-1);
  return {application:app,vitalSaved:saved,techniqueCost:p.cost-saved,modifier:0};
 }
 if(app==='soul-clarity'){
  const p=plans.soulAccess;if(!p||p.reason||p.su<1||!(s.souls?.[q.actorId]?.su>=p.su))return {reason:'soul-units'};
  return {application:app,modifier:3};
 }
 if(t.goods){if(!plans.goods?.creation||plans.goods.reason)return {reason:'professional-capability'};}
 else if(!plans.profession||plans.profession.reason)return {reason:'professional-capability'};
 return {application:app,modifier:2};
}
export function supportReport(p){if(!p)return null;const {application,modifier,manaSaved,vitalSaved}=p;return {application,modifier,...(manaSaved!==undefined?{manaSaved}:{}),...(vitalSaved!==undefined?{vitalSaved}:{})};}
