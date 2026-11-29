import {createHash} from 'node:crypto';
import {validRiftWindow,canCrossRift} from './rift-window.mjs';
import {validRealmProfile} from './world-scope.mjs';
// A natural source is an optional law on an existing anchor. Its one
// persistent destination and two directed connections are materialised
// by the existing world registration transaction when the clock reaches it.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const key=x=>typeof x==='string'&&/^[a-z][a-z0-9-]{0,29}$/.test(x);
export function validEmergence(e){
 return rec(e)&&Object.keys(e).every(k=>['key','opensAt','closesAt','period','stability','profile'].includes(k))&&key(e.key)&&validRiftWindow(e)&&validRealmProfile(e.profile);
}
function batchFor(s,origin,a){
 const e=a.emergence,base='natural-'+e.key,realm=base+'-realm',world=base+'-world',region=base+'-region',landing=base+'-landing',anchor=base+'-anchor',out=base+'-out',back=base+'-back',deposit=base+'-deposit',ore=base+'-ore';
 const digest=createHash('sha256').update(JSON.stringify([s.campaignId,origin,e.key])).digest();
 const name=e.key.split('-').filter(Boolean).map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');
 const quantity=8+2*(digest[0]%9),purity=60+digest[1]%31,grade=2+digest[2]%3;
 const b={entities:{},facts:{},targets:{},dimensionalAnchors:{},dimensionalRifts:{},worldScopes:{},biospheres:{},items:{},stocks:{}};
 const add=(id,kind,n,summary)=>{b.entities[id]={kind,name:n,summary,links:[]};b.facts['fact-'+id]={entityId:id,text:summary,kind:'fact',discovery:'resolved'};return 'fact-'+id;};
 const rf=add(realm,'realm',name+' Realm','A distinct persistent realm with '+e.profile.category+' conditions.');
 const wf=add(world,'world',name+' World','A world within the '+name+' Realm.');
 const rg=add(region,'region',name+' Frontier','A newly charted mineral frontier of the '+name+' World.');
 add(landing,'wilderness',name+' Landing','The local arrival site of a natural spatial connection.');
 const af=add(anchor,'object',name+' Landmark','A local landmark that may be personally attuned.');
 const of=add(out,'rift',name+' Outward Aperture','A natural directed connection from a surveyed local source.');
 const bf=add(back,'rift',name+' Return Aperture','A distinct return connection at the frontier landing.');
 const df=add(deposit,'object',name+' Mineral Deposit','A finite mineral deposit at the frontier landing.');
 b.worldScopes[realm]={kind:'realm',fact:rf,resistance:3,realmProfile:structuredClone(e.profile)};
 b.worldScopes[world]={kind:'world',parent:realm,fact:wf,resistance:3};
 b.worldScopes[region]={kind:'region',parent:world,fact:rg,resistance:2,locations:[landing]};
 b.biospheres[region]={capacity:100,populations:{},abstract:true};
 b.dimensionalAnchors[anchor]={law:a.law,location:landing,fact:af};
 const schedule={opensAt:e.opensAt,closesAt:e.closesAt,...(e.period!==undefined?{period:e.period}:{}),...(e.stability?{stability:structuredClone(e.stability)}:{})};
 for(const [id,from,to,fact] of [[out,origin,anchor,of],[back,anchor,origin,bf]])b.dimensionalRifts[id]={law:a.law,from,to,fact,...schedule,requires:['walk'],mana:5};
 const survey=(id,location,description,facts,gate)=>{b.targets[id]={location,progress:0,context:{description,dc:8,cost:1,seconds:6,uses:1,requiresKnowledge:[],successFacts:[...new Set(facts)],sharedSurvey:true,...gate},physical:{requires:['grip'],onSuccess:{damage:6,damageKind:'environment'},onFailure:{damage:10,damageKind:'environment'}}};};
 survey(base+'-survey-out',a.location,'Survey the local natural aperture and its distant landmark.',[of,a.fact,af],{riftSurvey:out});
 survey(base+'-survey-back',landing,'Survey the local return aperture.',[bf,af,a.fact],{riftSurvey:back});
 survey(base+'-survey-site',landing,'Survey the local frontier, realm and mineral deposit.',[rf,wf,rg,'fact-'+landing,af,df],{siteSurvey:region});
 for(const [suffix,location,subject] of [['out',a.location,out],['back',landing,back]])b.targets[base+'-cross-'+suffix]={location,progress:0,dimensional:{law:a.law,kind:'cross-rift',subject,seconds:6,dc:10}};
 for(const [suffix,location,subject] of [['origin',a.location,origin],['landing',landing,anchor]])b.targets[base+'-attune-'+suffix]={location,progress:0,dimensional:{law:a.law,kind:'attune-anchor',subject,seconds:4,dc:10}};
 b.items[ore]={name:name+' Resonant Mineral',kind:'material',material:{grade,rarity:'uncommon',purity,condition:100,origin:landing,properties:{resonance:20+digest[3]%31,hardness:15+digest[4]%26},traits:['spatially resonant'],form:'crystal',unit:'piece'}};
 b.stocks[deposit]={[ore]:quantity};
 b.targets[base+'-gather']={location:landing,progress:0,goods:{kind:'gather',item:ore,vendor:deposit,quantity:2,price:0,cost:1,seconds:120,dc:0,uses:quantity/2,rift:out,riftAccess:'local',requiresKnowledge:[af,df]},physical:{requires:['grip'],onSuccess:{damage:8,damageKind:'environment'}}};
 return {base,out,b};
}
const existing=(s,k)=>k==='entities'||k==='facts'?s.world?.[k]:k==='items'||k==='stocks'?s.goods?.[k]:s[k];
// Reserve generated identities while a source is latent. Existing output
// is never replaced: stocks, progress, facts and ecological history persist.
export function validateEmergences(s){
 const keys=new Set();
 for(const [origin,a] of Object.entries(s.dimensionalAnchors??{})){
  if(!own(a,'emergence'))continue;
  if(!validEmergence(a.emergence)||(s.dimensionalLaws?.[a.law]?.maxAttainment??0)<10||keys.has(a.emergence.key))throw Error('invalid natural rift emergence');
  keys.add(a.emergence.key);
  const {out,b}=batchFor(s,origin,a),formed=own(s.dimensionalRifts,out);
  if(formed&&s.time<a.emergence.opensAt)throw Error('premature natural rift emergence');
  for(const [k,entries] of Object.entries(b))for(const id of Object.keys(entries))if(own(existing(s,k),id)!==formed)throw Error('natural rift identity conflict');
  if(formed)for(const [id,r] of Object.entries(b.dimensionalRifts)){
   const actual=s.dimensionalRifts[id];if(actual.law!==r.law||actual.from!==r.from||actual.to!==r.to||actual.fact!==r.fact||actual.opensAt!==r.opensAt)throw Error('invalid natural rift provenance');
  }
 }
}
export function advanceRiftEmergence(s,register){
 for(const [origin,a] of Object.entries(s.dimensionalAnchors??{}).sort(([x],[y])=>x.localeCompare(y))){
  const e=a.emergence;if(!e||s.time<e.opensAt||own(s.dimensionalRifts,'natural-'+e.key+'-out'))continue;
  // Respect the existing technical scope limit rather than crashing an
  // otherwise valid action. The source remains latent if capacity is full.
  if(Object.keys(s.worldScopes??{}).length>509)continue;
  const {b}=batchFor(s,origin,a);register(s,b);
 }
}
export function localSurveyOptions(s,actorId){
 const a=s.actors[actorId];if(!a?.living?.health.hp)return [];
 return Object.entries(s.targets).filter(([,t])=>{const c=t.context;return c?.sharedSurvey===true&&t.location===a.location&&c.uses&&c.successFacts.some(k=>!a.knowledge.includes(k))&&c.requiresKnowledge.every(k=>a.knowledge.includes(k))&&a.mana>=c.cost&&(!c.riftSurvey||canCrossRift(s.dimensionalRifts[c.riftSurvey],s.time,c.seconds));}).map(([targetId,t])=>({targetId,description:t.context.description,seconds:t.context.seconds,cost:t.context.cost}));
}
export function surveyGoals(s,actorId){
 const a=s.actors[actorId],p=a.agency.personality;
 if(p.ambition<p.caution||a.living.health.hp<=20)return [];
 return localSurveyOptions(s,actorId).map(({targetId})=>({id:targetId,source:'rift-survey',targetId,intent:'attempt',motive:'growth',priority:5,repeat:false,done:false}));
}
