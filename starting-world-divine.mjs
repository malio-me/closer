import {candidateGodhoodLaw,withMiddleGodhood,withAdvancedGodhood,withApexGodhood,withGodhoodIdentity,withGodhoodRefinement} from './godhood.mjs';
import {candidateMysticismLaw,withMiddleMysticism,withAdvancedMysticism,withApexMysticism,withTranscendentMysticism,withMysticismIdentity,withMysticismInfrastructure,withMysticismRefinement} from './mysticism.mjs';
// Newly authored traditional divine inhabitants, not invented mortal ancestors.
export const divineTraditions={
 hearth:['Aureth','Hospitality and the hearth','hearth','Veyra of the Threshold','A'],
 stars:['Nysara','Observation and the night sky','stars','Orien of the Meridian','S'],
 tides:['Thalor','Voyages and safe return','tides','Miren of the Shoals','B']
};
const law='foundation-godhood',mystic='foundation-mysticism';
export function divineFoundation(h){
 const {batch,entity,fact}=h,b=batch();
 b.entities['divine-heavens']=entity('divine-realm','Divine Heavens','A separate realm of independently embodied divine inhabitants.');
 b.facts['fact-divine-heavens']=fact('divine-heavens','The Divine Heavens are an independent divine realm.');
 b.divineFirmamentLaws={[law]:{...withGodhoodRefinement(withGodhoodIdentity(withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw()))))),name:'Divine Firmament',claimSeconds:3600}};
 b.mysticismLaws={[mystic]:{...withMysticismRefinement(withMysticismInfrastructure(withMysticismIdentity(withTranscendentMysticism(withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw()))))))),name:'Divine Mysticism',permissionSeconds:3600,blessingSeconds:120}};
 return b;
}
export function attachDivineTradition(b,spec,h){
 const [slug,region]=spec,data=divineTraditions[slug];if(!data)return b;
 const [name,aspect,concept,custodianName,profile]=data,{entity,link,fact,person,institution,leaderRoles}=h;
 const realm='divine-heavens',org='power-'+slug,god='deity-'+slug,custodian='custodian-'+slug,leader=org+'-leader',worker=org+'-worker',location=region+'-capital',charter='fact-'+org,source='essence-'+slug,sourceFact='fact-'+source,domain='domain-'+slug,domainFact='fact-'+domain,site='sacred-site-'+slug,siteFact='fact-'+site,identityFact='fact-'+god,pantheon='pantheon-'+slug,pantheonFact='fact-'+pantheon;
 b.entities[source]=entity('divine-source',name+' essence well','A finite Divine Essence source.',[link('entity',realm)]);
 b.entities[domain]=entity('divine-domain',aspect,'A potential domain, not a pre-granted divine authority.',[link('entity',realm)]);
 b.entities[site]=entity('sacred-site',name+' communion site','A site of petition and independent divine response.',[link('entity',org),link('entity',location)]);
 b.facts[sourceFact]=fact(source,'A finite divine essence well is accessible in the Divine Heavens.');
 b.facts[domainFact]=fact(domain,'The domain of '+aspect+' requires a custodian’s acknowledgment and a demonstrated native application.');
 b.facts[siteFact]=fact(site,'The sacred site permits a prepared practitioner to petition '+name+'; no answer is guaranteed.');
 b.facts[identityFact]=fact('person-'+god,name+' is an independent traditional deity associated with '+aspect+'.');
 b.entities[pantheon]=entity('divine-council',name+' proposed divine council','A proposed divine council with no ratified pantheon membership.',[link('entity',realm)]);
 b.facts[pantheonFact]=fact(pantheon,'A charter proposal requires actual domain capability and independent ratification.');
 person(b,{id:god,name,location:realm,age:180,story:name+' is a divine inhabitant seeking to develop '+aspect+' and establish voluntary mortal patronage.',traits:[82,87,61,78,57],share:[charter,sourceFact,domainFact,siteFact,identityFact,pantheonFact]});
 person(b,{id:custodian,name:custodianName,location:realm,age:200,story:custodianName+' safeguards access to the proposed domain and evaluates its claimant independently.',traits:[56,90,83,69,45],share:[domainFact,pantheonFact]});
 for(const a of [god,custodian]){b.actors[a].living.origin='divine';b.actors[a].agency.routine={interval:30,nextAt:30};}
 b.actors[god].attribute=26;b.actors[god].proficiency=3;
 b.divinities={[god]:{origin:'traditional'},[custodian]:{origin:'traditional'}};
 b.divineFirmamentEnroll={[god]:{law,talent:{group:'divine',disciplines:['godhood'],profile},focus:{hearth:'legacy',stars:'affinity',tides:'construction'}[slug]}};
 b.divineEssenceSources={[source]:{law,location:realm,fact:sourceFact,capacity:1000000}};
 b.divineDomains={[domain]:{law,location:realm,fact:domainFact,concept,custodian}};
 b.patronages={[god]:{organisation:org,location,fact:charter,refinement:true}};
 b.mysticismSites={[site]:{law:mystic,patron:god,location,fact:siteFact}};
 b.mysticismEnroll={[worker]:{law:mystic,talent:{group:'sacred',disciplines:['mysticism'],profile:'A'},focus:'liturgy'}};
 b.accounts.push(pantheon);b.stocks[pantheon]={};b.organisations[pantheon]=institution(leaderRoles('Charter custodian','Council observer'),[[custodian,'leader'],[god,'member']]);
 b.divinePantheons={[pantheon]:{founder:god,location:realm,fact:pantheonFact}};
 for(const a of [leader,worker]){b.actors[a].knowledge.push(siteFact,identityFact);b.actors[a].agency.shareable.push(siteFact,identityFact);}
 const goal=(actor,id,intent,priority,repeat=false,motive='growth')=>b.actors[actor].agency.goals.push({id,intent,targetId:slug+'-'+id,motive,priority,repeat,done:false,...(repeat?{cooldown:30}:{})});
 const pat=(id,kind,loc,extra={})=>b.targets[slug+'-'+id]={location:loc,progress:0,patronage:{kind,patron:god,seconds:30,...extra}};
 pat('offer','offer-patronage',realm);pat('recognise','recognise-patronage',location);pat('faith','profess-faith',location);pat('renounce','renounce-faith',location);
 pat('council-offer','offer-pantheon',realm,{pantheon});pat('council-ratify','ratify-pantheon',realm,{pantheon});
 goal(god,'offer','patronage',100);goal(leader,'recognise','patronage',100);goal(worker,'faith','patronage',100);goal(god,'council-offer','patronage',99);goal(custodian,'council-ratify','patronage',99);
 const divine=(id,kind,extra={})=>b.targets[slug+'-'+id]={location:realm,progress:0,godhood:{law,kind,seconds:30,dc:1,...extra}};
 divine('draw','draw-essence',{subject:source,amount:100000});goal(god,'draw','cultivate-godhood',50,true);
 divine('assess','assess');goal(god,'assess','cultivate-godhood',49);divine('anchor','anchor-existence',{subject:domain});goal(god,'anchor','cultivate-godhood',98);
 divine('ignite','ignite-spark');goal(god,'ignite','cultivate-godhood',98);
 const positions=['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1','axis-domain','facet-1','channel-3','node-3','axis-anchoring','channel-4','node-4','interface-1','anchor-1'];
 for(const [j,subject] of positions.entries()){divine('open-'+subject,'open-position',{subject});goal(god,'open-'+subject,'cultivate-godhood',90-j);}
 divine('stabilise','stabilize-circulation');goal(god,'stabilise','cultivate-godhood',95);
 divine('petition-domain','petition-domain',{subject:domain});goal(god,'petition-domain','cultivate-godhood',97,true);
 divine('acknowledge-domain','acknowledge-domain',{subject:domain,claimant:god});goal(custodian,'acknowledge-domain','cultivate-godhood',100,true);
 b.targets[slug+'-prove-domain']={location:realm,progress:0,context:{actorId:god,description:'Demonstrate a bounded native domain capability.',dc:1,cost:2,seconds:30,uses:1,requiresKnowledge:[domainFact],successFacts:[]},godhoodUse:{law,domain,mode:'domain'}};
 goal(god,'prove-domain','attempt',98);
 const rite=(id,kind,loc,extra={})=>b.targets[slug+'-'+id]={location:loc,progress:0,mysticism:{law:mystic,kind,seconds:30,dc:1,site,...extra}};
 rite('petition-communion','petition',location,{purpose:'communion'});rite('answer-communion','answer',realm,{subject:worker});rite('commune','commune',location);rite('consecrate','consecrate',location);
 b.targets[slug+'-assess-sacred']={location,progress:0,mysticism:{law:mystic,kind:'assess',seconds:30,dc:1}};
 rite('prepare-rite','prepare-rite',location,{amount:1});rite('petition-benediction','petition',location,{purpose:'benediction'});rite('benediction','benediction',location);
 goal(worker,'petition-communion','cultivate-mysticism',99,true);goal(god,'answer-communion','cultivate-mysticism',100,true);goal(worker,'commune','cultivate-mysticism',100);goal(worker,'consecrate','cultivate-mysticism',99);
 b.actors[worker].agency.routine={interval:300,nextAt:300};
 b.targets['read-'+god]={location,progress:0,social:{npc:leader,kind:'request-knowledge',topic:identityFact,seconds:300}};
 b.targets['read-'+site]={location,progress:0,social:{npc:leader,kind:'request-knowledge',topic:siteFact,seconds:300}};
 return b;
}

// Higher sacred opportunities remain proposals and real paid rites. No
// Consecration, healing, divine assent, treasury transfer or field is seeded.
export function sacredCurriculum(s,player=false){
 const batches=[];
 for(const [slug,region] of [['hearth','valedorn'],['stars','asteria'],['tides','lythria']]){
  const loc=region+'-capital',site='sacred-site-'+slug,siteFact='fact-'+site,patron='deity-'+slug,worker='power-'+slug+'-worker',leader='power-'+slug+'-leader',org='power-'+slug;
  const actor=player?'a':worker,patient=player?worker:leader,prefix=slug+'-'+(player?'pilgrim':'initiate');
  if(!s.mysticism?.[actor])continue;
  const targets={},goals={};
  const goal=(who,id,intent='cultivate-mysticism',priority=100,repeat=true,motive='growth')=>(goals[who]??=[]).push({id:prefix+'-'+id,intent,targetId:prefix+'-'+id,motive,priority,repeat,done:false,...(repeat?{cooldown:8}:{})});
  const rite=(id,kind,extra={},location=loc,seconds=8)=>targets[prefix+'-'+id]={location,progress:0,mysticism:{law:mystic,kind,site,seconds,dc:1,...extra}};
  const use=(id,mode,description)=>targets[prefix+'-'+id]={location:loc,progress:0,context:{actorId:actor,description,dc:8,cost:0,seconds:4,uses:1,requiresKnowledge:[siteFact],successFacts:[]},mysticismUse:{law:mystic,site,...(mode?{mode}:{})}};
  targets[prefix+'-survey']={location:loc,progress:0,context:{actorId:actor,description:'Read the public sacred-site charter and permitted ritual practices.',dc:1,cost:0,seconds:8,uses:1,requiresKnowledge:[],successFacts:[siteFact]}};
  rite('prepare','prepare-rite',{amount:6},loc,8);
  rite('petition-intercession','petition',{purpose:'intercession',beneficiary:patient},loc,30);rite('offer-intercession','offer-intercession');rite('accept-intercession','accept-intercession');rite('decline-intercession','decline-intercession');
  use('blessing-work',null,'Discharge a prepared benediction in a local sacred observation.');
  use('manifestation-use','manifestation','Apply a finite manifestation to a local sacred observation.');
  use('legate-work','legate','Complete a specifically sanctioned sacred archive mission.');
  use('sanctified-work','sanctified','Use the shared sanctification for a genuine local application.');
  use('domain-work','domain','Use the shared sacred domain for a genuine local application.');
  use('mandate-work','mandate','Discharge a specifically authorized domain mandate.');
  for(const [purpose,mission] of [['vessel'],['manifestation'],['legate','legate-work'],['sanctification'],['miracle','miracle'],['domain'],['mandate','mandate-work'],['ministry','ministry']])rite('petition-'+purpose,'petition',{purpose,...(mission?{mission:prefix+'-'+mission}:{})},loc,30);
  for(const [id,kind] of [['vessel','form-vessel'],['manifest','manifest'],['dismiss','dismiss-manifestation'],['sanctify','sanctify'],['domain','establish-domain']])rite(id,kind);
  for(const purpose of ['miracle','ministry']){
   const mission=prefix+'-'+purpose;
   rite(purpose,'perform-miracle',{subject:actor,patient,purpose,...(purpose==='ministry'?{organisation:org,fee:3}:{})});
   rite('offer-'+purpose,'offer-miracle',{mission});rite('accept-'+purpose,'accept-miracle',{mission});rite('refuse-'+purpose,'refuse-miracle',{mission});
   goal(patient,'accept-'+purpose,'cultivate-mysticism',100,true,'growth');
  }
  rite('approve-ministry','approve-ministry',{mission:prefix+'-ministry'});goal(leader,'approve-ministry');
  rite('revoke-authority','revoke-authority',{subject:actor},'divine-heavens');rite('revoke-domain','revoke-domain',{subject:actor},'divine-heavens');
  goal(patient,'accept-intercession','cultivate-mysticism',100,true,'growth');
  // NPC initiates can prepare and petition through the same native owner.
  // A pending offer is never treated as acceptance.
  if(!player){
   for(const [id,priority,repeat] of [['vessel',100,false],['offer-intercession',100,true],['petition-vessel',99,true],['petition-intercession',99,true],['manifest',98,true],['petition-manifestation',97,true],['sanctify',96,true],['petition-sanctification',95,true],['petition-legate',94,true],['prepare',70,true]])goal(actor,id,'cultivate-mysticism',priority,repeat);
   goal(actor,'legate-work','attempt',100,false);
   goal(actor,'blessing-work','attempt',99,false);
   (goals[actor]??=[]).push({id:prefix+'-rest',intent:'rest',targetId:'mana-rest-'+loc,motive:'survival',priority:20,repeat:true,done:false,cooldown:30});
   // Existing early benediction targets need goals to be usable by faithful NPCs.
   (goals[actor]??=[]).push(...[['benediction',100,false],['petition-benediction',98,true]].map(([id,priority,repeat])=>({id:prefix+'-'+id,intent:'cultivate-mysticism',targetId:slug+'-'+id,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:8}:{})})));
  }
  batches.push({batch:{targets},goals,patron,actor,patient,slug});
 }
 return batches;
}
