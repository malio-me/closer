// A genuinely independent spirit is not an equipped weapon. A local pact
// remains a proposed agreement until the two actual owners resolve it.
const location='elaris-capital',law='foundation-covenant',spirit='root-echo',pact='root-player-pact',fact='fact-'+pact;
export function playerCovenantAgreement(s){
 if(!s.covenant?.a||!s.covenant?.[spirit])return null;
 const b={entities:{[pact]:{kind:'covenant',name:'Rootwater mutual defence agreement',summary:'Proposed reciprocal spiritual assistance, limited to actual consent and paid contributions.',links:[{kind:'actor',id:'a'},{kind:'actor',id:spirit}]}},facts:{[fact]:{entityId:pact,text:'The proposed Rootwater agreement requires both parties to contribute one unit of resonance, independently accept its terms and renew any further technique permissions.',kind:'fact',discovery:'narrative'}},covenantPacts:{[pact]:{law,initiator:'a',spirit,fact,duration:3600,terms:{initiator:1,spirit:1}}},targets:{}};
 const add=(id,kind,extra={})=>b.targets['root-player-'+id]={location,progress:0,covenant:{law,kind,seconds:10,dc:8,subject:pact,...extra}};
 for(const [id,kind] of [['offer','offer-pact'],['accept','accept-pact'],['seal','seal-pact'],['contribute','contribute-resonance'],['withdraw','withdraw-pact'],['settle','settle-pact'],['amend','propose-amendment'],['accept-amend','accept-amendment'],['seal-amend','seal-amendment'],['revoke','revoke-technique']])add(id,kind);
 b.targets['root-player-read-terms']={location,progress:0,social:{npc:spirit,kind:'request-knowledge',topic:fact,seconds:30}};
 const guard=(id,description,mode)=>b.targets[id]={location,progress:0,context:{actorId:'a',description,dc:8,cost:0,seconds:5,uses:1,requiresKnowledge:[fact],successFacts:[]},covenantUse:{law,pact,...(mode?{mode}:{})},combat:{kind:'guard',mode:'counter',against:'spiritual',scaling:'native',...(mode?{repeatable:true}:{})}};
 guard('root-player-harmony-counter','Channel a fulfilled pact into a spiritual counter.');
 guard('root-player-cooperative-counter','Invoke an independently authorized cooperative spiritual counter.','cooperative');
 add('authorize-counter','authorize-technique',{target:'root-player-cooperative-counter'});
 return {batch:b,spirit,fact,goals:[
  {id:'player-pact-accept',intent:'cultivate-covenant',targetId:'root-player-accept',motive:'social',priority:90,repeat:false,done:false},
  {id:'player-pact-contribute',intent:'cultivate-covenant',targetId:'root-player-contribute',motive:'social',priority:89,repeat:false,done:false},
  {id:'player-pact-amend',intent:'cultivate-covenant',targetId:'root-player-accept-amend',motive:'social',priority:88,repeat:false,done:false},
  {id:'player-pact-authorize',intent:'cultivate-covenant',targetId:'root-player-authorize-counter',motive:'social',priority:87,repeat:true,done:false,cooldown:10},
  {id:'player-pact-resonate',intent:'cultivate-covenant',targetId:'root-resonate',motive:'growth',priority:65,repeat:true,done:false,cooldown:10},
  {id:'player-pact-regulate',intent:'cultivate-covenant',targetId:'root-regulate',motive:'growth',priority:64,repeat:true,done:false,cooldown:10}
 ]};
}
export function covenantCurriculum(s){
 const targets={},l=s.covenantLaws[law];
 const add=(id,kind,extra={})=>{if(!Object.hasOwn(s.targets,id))targets[id]={location,progress:0,covenant:{law,kind,seconds:30,dc:8,...extra}};};
 for(const [group,n] of [['facet',10],['axis',8],['channel',26],['node',26],['link',24],['chamber',3]])for(let i=1;i<=n;i++){const id=group+'-'+i;if(l.positions[id])add('root-'+id,'open-position',{subject:id});}
 for(const subject of ['reciprocity','harmony','specificity','coordination','projection'])add('root-study-'+subject,'study',{subject,effort:6});
 const entries=Object.entries(targets),batches=[];for(let i=0;i<entries.length;i+=50)batches.push({targets:Object.fromEntries(entries.slice(i,i+50))});return batches;
}
