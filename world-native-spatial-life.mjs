// Existing native laws, not new power or resource owners.
import {candidateDimensionalLaw,withIntermediateDimensional,withAdvancedDimensional,withApexDimensional} from './dimensional.mjs';
import {withDimensionalIdentity} from './dimensional-identity.mjs';
import {withDimensionalRefinement} from './dimensional-refinement.mjs';
import {candidateTransmutationLaw} from './transmutation.mjs';
import {withIntermediateTransmutation} from './transmutation-middle.mjs';
import {withAdvancedTransmutation} from './transmutation-advanced.mjs';
import {withApexTransmutation} from './transmutation-apex.mjs';
import {withGenesisIdentity} from './transmutation-identity.mjs';
import {withGenesisRefinement} from './transmutation-refinement.mjs';
const spatial='foundation-dimensional',genesis='foundation-transmutation',food='genesis-nutrient-fruit',substrate='genesis-living-substrate';
export function spatialLifeFoundation(){return {
 items:{[food]:{name:'Cultivated nutrient fruit',kind:'food'},[substrate]:{name:'Prepared living substrate',kind:'material'}},
 dimensionalLaws:{[spatial]:{...withDimensionalRefinement(withDimensionalIdentity(withApexDimensional(withAdvancedDimensional(withIntermediateDimensional(candidateDimensionalLaw()))))),name:'Continental Dimensional Arts'}},
 transmutationLaws:{[genesis]:{...withGenesisRefinement(withGenesisIdentity(withApexTransmutation(withAdvancedTransmutation(withIntermediateTransmutation(candidateTransmutationLaw(food,substrate)))))),name:'Continental Living Transmutation'}}
};}
const context=(description,seconds=4)=>({actorId:'a',description,dc:8,cost:1,seconds,uses:1,requiresKnowledge:[],successFacts:[]});
export function spatialTraining(h){
 const {batch,entity,link,fact}=h,b=batch(),location='asteria-capital';
 b.dimensionalAnchors={};
 const add=(key,kind,extra={},loc=location)=>{b.targets['spatial-'+key]={location:loc,progress:0,dimensional:{law:spatial,kind,seconds:30,dc:8,...extra}};};
 add('awaken','awaken');add('assess','assess');add('recover','recover',{effort:2});add('stabilize','stabilize',{effort:2});add('recover-deep','recover',{effort:6});add('stabilize-deep','stabilize',{effort:6});
 for(const [family,n] of [['axis',6],['facet',6],['pathway',6],['anchor',4]])for(let i=1;i<=n;i++)add(family+'-'+i,'open-position',{subject:family+'-'+i});
 for(const principle of ['orientation','anchoring','fabric','folding','passage','boundary'])add('study-'+principle,'study',{subject:principle,effort:6});
 b.targets['spatial-orient']={location,progress:0,context:context('Demonstrate spatial orientation using the actual lattice.'),dimensionalUse:{law:spatial,application:'orient'}};
 for(const kingdom of ['asteria','valedorn']){
  const id='continental-spatial-anchor-'+kingdom,loc=kingdom+'-capital',f='fact-'+id;
  b.entities[id]=entity('object','Surveyed spatial landmark','A measured geographic landmark; its existence does not provide a personal attunement.',[link('entity',loc)]);
  b.facts[f]={...fact(id,'The surveyed landmark can be used for a genuine native anchor attunement.'),discovery:'resolved'};
  b.dimensionalAnchors[id]={law:spatial,location:loc,fact:f};
  b.targets['survey-spatial-'+kingdom]={location:loc,progress:0,context:{...context('Survey the local landmark.'),successFacts:[f]}};
  add('attune-'+kingdom,'attune-anchor',{subject:id},loc);
  add('release-'+kingdom,'release-anchor',{subject:id},loc);
  add('boundary-'+kingdom,'raise-boundary',{subject:id},loc);
  add('release-boundary-'+kingdom,'release-boundary',{subject:id},loc);
  const other=kingdom==='asteria'?'valedorn':'asteria';
  add('passage-'+kingdom,'traverse',{subject:id,other:'continental-spatial-anchor-'+other,route:'road-'+kingdom+'-'+other},loc);
  if(kingdom!=='asteria'){add('recover-'+kingdom,'recover',{effort:6},loc);add('stabilize-'+kingdom,'stabilize',{effort:6},loc);}
  for(const [application,seconds] of [['weave',3],['fold',4]])b.targets['spatial-'+application+'-'+kingdom]={location:loc,progress:0,context:context('Demonstrate spatial '+application+'.',seconds),dimensionalUse:{law:spatial,application,anchor:id}};
 }
 return b;
}
export function spatialAdvancedTraining(s){
 const targets={},l=s.dimensionalLaws[spatial];
 for(const [family,n] of [['facet',12],['pathway',24],['junction',24],['boundary',24],['chamber',1]])for(let i=1;i<=n;i++){
  const subject=family+'-'+i,id='spatial-'+subject;
  if(!Object.hasOwn(s.targets,id)&&Object.hasOwn(l.positions,subject))targets[id]={location:'asteria-capital',progress:0,dimensional:{law:spatial,kind:'open-position',subject,seconds:30,dc:8}};
 }
 const entries=Object.entries(targets),batches=[];for(let i=0;i<entries.length;i+=50)batches.push({targets:Object.fromEntries(entries.slice(i,i+50))});
 return batches;
}
export function genesisTraining(h){
 const {batch,entity,link}=h,b=batch(),location='elaris-capital',store='genesis-garden-supply';
 b.entities[store]=entity('shop','Genesis garden supply','Cultivated fruit and prepared substrate supplied in finite quantities.',[link('entity',location)]);
 b.accounts.push(store);b.stocks[store]={[food]:800,[substrate]:100};
 for(const [item,price,quantity,uses] of [[food,2,4,200],[substrate,2,1,100]])b.targets['buy-'+item]={location,progress:0,goods:{kind:'buy',item,vendor:store,quantity,price,cost:0,seconds:60,dc:0,uses}};
 const add=(key,kind,extra={})=>{b.targets['genesis-'+key]={location,progress:0,transmutation:{law:genesis,kind,seconds:30,dc:8,...extra}};};
 add('assess','assess');add('nourish','nourish',{amount:4});add('charge','generate-charge',{amount:2});add('regulate','regulate',{amount:2});
 for(const [axis,n] of [['cellular',4],['metabolic',2],['regenerative',4]]){
  add(axis+'-axis','open-position',{subject:axis+'-axis'});
  for(let i=1;i<=n;i++){add(axis+'-channel-'+i,'open-position',{subject:axis+'-channel-'+i});if(axis!=='metabolic')add(axis+'-node-'+i,'open-position',{subject:axis+'-node-'+i});if(axis==='regenerative')add(axis+'-locus-'+i,'open-position',{subject:axis+'-locus-'+i});}
 }
 for(const principle of ['vital','cellular','tissue','organ','modification','integration','adaptation','refinement','heredity','symbiosis','metamorphosis','architecture'])add('study-'+principle,'study',{subject:principle,effort:6});
 b.targets['genesis-perceive']={location,progress:0,context:context('Demonstrate perception of the living Genesis core.'),transmutationUse:{law:genesis,application:'perceive'}};
 b.targets['genesis-cellular-proof']={location,progress:0,context:context('Demonstrate native cellular regulation.'),transmutationUse:{law:genesis,application:'cellular'}};
 add('attune','attune');add('reconstruct','reconstruct-tissue',{amount:2});
 return b;
}

export function genesisAdvancedTraining(s){
 const l=s.transmutationLaws[genesis],targets={},location='elaris-capital';
 const add=(key,kind,extra={})=>{const id='genesis-'+key;if(!Object.hasOwn(s.targets,id))targets[id]={location,progress:0,transmutation:{law:genesis,kind,seconds:30,dc:8,...extra}};};
 for(const [key,d] of Object.entries(l.positions)){
  if(key==='genesis-core'||key==='sanctuary-seed'||d.minimum>8)continue;
  const n=Number(key.split('-').at(-1));
  if(key.endsWith('-integration')&&!['cellular','regenerative'].includes(d.axis))continue;
  const limit=['cellular','regenerative','hereditary','integrative'].includes(d.axis)?32:d.axis==='immune'?24:d.axis==='endocrine'?20:16;
  if(n>limit)continue;
  add(key,'open-position',{subject:key});
 }
 for(const [organ,axis] of [['heart','circulatory'],['lung','respiratory'],['bone','skeletal'],['muscle','muscular'],['brain','neural'],['immune','immune']]){add('restore-'+organ,'restore-organ',{organ});add('modify-'+organ,'modify-organ',{subject:organ});}
 for(const [mode,a,b,channel] of [['endurance','heart','lung','environment'],['resilience','bone','muscle','kinetic'],['regulation','brain','immune','magical']]){
  add('integrate-'+mode,'integrate-systems',{subject:a,other:b});add('adapt-'+channel,'activate-adaptation',{subject:channel});add('refine-'+mode,'refine-constitution',{subject:mode});add('imprint-'+mode,'imprint-heredity',{subject:mode});add('form-'+mode,'activate-metamorphosis',{subject:mode});
 }
 // Optional physical stress trials. The real adaptation resolver pays and
 // records proof only if an eligible active form absorbs the matching harm.
 // No forced injury, scripted success, rank award or automatic recovery.
 for(const channel of ['environment','kinetic','magical'])for(let i=1;i<=3;i++){
  const harm={damage:20,damageKind:channel};
  targets['genesis-adaptation-trial-'+channel+'-'+i]={location,progress:0,context:{...context('Optional controlled '+channel+' stress trial; exposes the participant to up to 20 nonfatal harm.',2),dc:8,cost:0},physical:{onSuccess:{...harm},onFailure:{...harm}}};
 }
 targets['genesis-metamorphic-proof']={location,progress:0,context:context('Demonstrate an active, paid native metamorphic form.',4),transmutationUse:{law:genesis,application:'metamorphic'}};
 const entries=Object.entries(targets),batches=[];for(let i=0;i<entries.length;i+=60)batches.push({targets:Object.fromEntries(entries.slice(i,i+60))});return batches;
}

// Existing sanctuary custodian Eira Fern pursues an independently resolved
// introductory Genesis discipline. The player receives no partner, proof or
// transferred energy until both actors actually fulfil the native actions.
export function genesisPartnerTraining(s){
 const a='power-grovekeepers-worker',location='elaris-capital',factId='fact-genesis-partner-interest',targets={};
 if(!s.actors[a]?.agency||s.transmutation?.[a])throw Error('missing Genesis training partner');
 const b={facts:{[factId]:{entityId:'person-'+a,text:'Eira Fern is studying biological perception and is interested in discussing voluntary mutual Genesis research. Any symbiosis requires both participants to act and may be withdrawn.',kind:'fact',discovery:'narrative'}},transmutationEnroll:{[a]:{law:genesis,talent:{group:'genesis-steward',disciplines:['transmutation'],profile:'B'}}},targets};
 targets['genesis-eira-perceive']={location,progress:0,context:{...context('Eira independently demonstrates biological perception.',4),actorId:a},transmutationUse:{law:genesis,application:'perceive'}};
 targets['genesis-eira-discuss']={location,progress:0,social:{npc:a,kind:'request-knowledge',topic:factId,seconds:30}};
 const goals=[{id:'genesis-perception',intent:'attempt',targetId:'genesis-eira-perceive',motive:'growth',priority:88,repeat:false,done:false}];
 if(s.transmutation?.a){
  for(const [key,kind,subject,extra] of [['offer','offer-symbiosis',a,{}],['accept','accept-symbiosis','a',{}],['withdraw','withdraw-symbiosis',a,{}],['eira-withdraw','withdraw-symbiosis','a',{}],['share','share-genesis',a,{amount:4}]]){
   targets['genesis-symbiosis-'+key]={location,progress:0,transmutation:{law:genesis,kind,subject,seconds:8,dc:8,...extra}};
  }
  goals.push({id:'genesis-symbiosis-consideration',intent:'cultivate-transmutation',targetId:'genesis-symbiosis-accept',motive:'social',priority:72,repeat:true,done:false,cooldown:3600});
 }
 return {batch:b,actor:a,fact:factId,goals};
}
export function playerGenesisGarden(s){
 if(!s.transmutation?.a)return null;
 const location='elaris-capital',site='genesis-player-plot',factId='fact-'+site;
 const b={entities:{[site]:{kind:'object',name:'Living architecture research plot',summary:'An empty cultivation plot assigned for native Genesis research. No structure or output has been formed.',links:[{kind:'entity',id:location},{kind:'actor',id:'a'}]}},facts:{[factId]:{entityId:site,text:'The empty research plot can support a real living structure only after its practitioner has earned the requisite biological architecture.',kind:'fact',discovery:'resolved'}},stocks:{[site]:{}},genesisSites:{[site]:{owner:'a',law:genesis,location,fact:factId,output:food}},targets:{}};
 b.targets['genesis-survey-plot']={location,progress:0,context:{...context('Inspect the empty living architecture plot.',30),successFacts:[factId]}};
 for(const [key,kind,extra] of [['grow','grow-architecture',{}],['cultivate','cultivate-architecture',{}],['harvest','harvest-architecture',{amount:4}]]){
  b.targets['genesis-plot-'+key]={location,progress:0,transmutation:{law:genesis,kind,subject:site,seconds:30,dc:8,...extra}};
 }
 return b;
}
