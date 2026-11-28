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
 b.accounts.push(store);b.stocks[store]={[food]:120,[substrate]:20};
 for(const [item,price,quantity,uses] of [[food,2,4,30],[substrate,2,1,20]])b.targets['buy-'+item]={location,progress:0,goods:{kind:'buy',item,vendor:store,quantity,price,cost:0,seconds:60,dc:0,uses}};
 const add=(key,kind,extra={})=>{b.targets['genesis-'+key]={location,progress:0,transmutation:{law:genesis,kind,seconds:30,dc:8,...extra}};};
 add('assess','assess');add('nourish','nourish',{amount:4});add('charge','generate-charge',{amount:2});add('regulate','regulate',{amount:2});
 for(const [axis,n] of [['cellular',4],['metabolic',2],['regenerative',4]]){
  add(axis+'-axis','open-position',{subject:axis+'-axis'});
  for(let i=1;i<=n;i++){add(axis+'-channel-'+i,'open-position',{subject:axis+'-channel-'+i});if(axis!=='metabolic')add(axis+'-node-'+i,'open-position',{subject:axis+'-node-'+i});if(axis==='regenerative')add(axis+'-locus-'+i,'open-position',{subject:axis+'-locus-'+i});}
 }
 for(const principle of ['vital','cellular','tissue','organ','modification','integration','adaptation','refinement','heredity','symbiosis','metamorphosis'])add('study-'+principle,'study',{subject:principle,effort:6});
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
  if(key.endsWith('-integration')||n>(['hereditary','endocrine'].includes(d.axis)?20:16))continue;
  add(key,'open-position',{subject:key});
 }
 for(const [organ,axis] of [['heart','circulatory'],['lung','respiratory'],['bone','skeletal'],['muscle','muscular'],['brain','neural'],['immune','immune']]){add('restore-'+organ,'restore-organ',{organ});add('modify-'+organ,'modify-organ',{subject:organ});}
 for(const [mode,a,b,channel] of [['endurance','heart','lung','environment'],['resilience','bone','muscle','kinetic'],['regulation','brain','immune','magical']]){
  add('integrate-'+mode,'integrate-systems',{subject:a,other:b});add('adapt-'+channel,'activate-adaptation',{subject:channel});add('refine-'+mode,'refine-constitution',{subject:mode});add('imprint-'+mode,'imprint-heredity',{subject:mode});add('form-'+mode,'activate-metamorphosis',{subject:mode});
 }
 const entries=Object.entries(targets),batches=[];for(let i=0;i<entries.length;i+=60)batches.push({targets:Object.fromEntries(entries.slice(i,i+60))});return batches;
}
