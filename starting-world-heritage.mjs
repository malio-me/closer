import {withArcaneRefinement} from './arcane-refinement.mjs';
import {withRunicRefinement} from './runic-refinement.mjs';
import {candidateArcaneLaw} from './arcane.mjs';
import {arcaneHeritage,withArcaneIdentity} from './arcane-identity.mjs';
import {candidateRunicLaw} from './runic.mjs';
import {runicHeritage,withRunicIdentity} from './runic-identity.mjs';
// Authored family-specific transmission probabilities. Native trait definitions
// are reused verbatim; potential is separate and no offensive licence is granted.
export const houseHeritages={
 aurevane:{system:'arcane',trait:'arcane-heritage-mana-architecture-legendary',chance:10000,parent:'A',child:'S',focus:'mana-architecture',story:'A guarded lineage known for unusually deep mana reserves; its custodians concentrate on civil infrastructure and non-offensive service.'},
 veyr:{system:'arcane',trait:'arcane-heritage-comprehension-exceptional',chance:7500,parent:'A',child:'A',focus:'comprehension',story:'The Starwater archives record an inherited affinity for understanding formulae; the presence of this trait in any individual is confidential.'},
 ardent:{system:'runic',trait:'runic-heritage-material-resonance-legendary',chance:10000,parent:'S',child:'A',focus:'material-resonance',story:'The family glassworks preserve a hereditary sensitivity to inscription materials, distinct from learned engineering skill.'},
 solmere:{system:'runic',trait:'runic-heritage-energy-circulation-exceptional',chance:6500,parent:'B',child:'A',focus:'energy-circulation',story:'The maritime branch prizes precise core management for navigational beacons and other licensed civil works.'},
 moonveil:{system:'arcane',trait:'arcane-heritage-affinity-exceptional',chance:8000,parent:'B',child:'S',focus:'affinity',story:'The grove branch preserves a hereditary affinity for essence studies; individuals must still earn awakening and mastery.'}
};
const catalog={...arcaneHeritage().inheritanceCatalog,...runicHeritage().inheritanceCatalog};
export function heritageFoundation(){
 const runic=withRunicIdentity(candidateRunicLaw(2));
 runic.materials['continental-inscription-plate']={tolerance:40,durability:20,families:['thermal','light','structure']};
 return {items:{'continental-inscription-plate':{name:'Continental inscription plate',kind:'material'}},inheritanceCatalog:Object.fromEntries(Object.values(houseHeritages).map(h=>[h.trait,catalog[h.trait]])),arcaneLaws:{'foundation-arcane':{...withArcaneRefinement(withArcaneIdentity(candidateArcaneLaw(3))),name:'Continental Arcane disciplines'}},runicLaws:{'foundation-runic':{...withRunicRefinement(runic),name:'Continental Runic disciplines'}}};
}
export function addHouseHeritage(b,slug,house,place,leader,heir){
 const h=houseHeritages[slug];if(!h)return;
 const d=catalog[h.trait],fact='fact-'+slug+'-ancestral-archive',native=d.nativeLaw;
 b.facts[fact]={entityId:house,text:h.story,kind:'fact',discovery:'narrative'};
 b.actors[leader].knowledge.push(fact); // not automatically shareable, nor exposed to public rankings
 b.actors[leader].living.development={ancestry:{lineages:[d.lineage]},constitutions:[{id:h.trait,nativeLaw:native,origin:'inherited',lineage:d.lineage,expression:'dormant'}],potential:[]};
 b.families[house].law=[{constitution:h.trait,lineage:d.lineage,nativeLaw:native,parentExpression:'any',...(h.chance===10000?{transmission:'certain'}:{transmission:'chance',chance:h.chance})}];
 const law='foundation-'+h.system,arcane=h.system==='arcane',enroll=b[arcane?'arcaneEnroll':'runicEnroll']??={};
 // No manually supplied trait on the descendant: registerFamilies owns transmission.
 for(const [actor,profile] of [[leader,h.parent],[heir,h.child]]){
  enroll[actor]=arcane?{law,talent:{group:'arcane',disciplines:['arcane'],profile},focus:h.focus}:{law,talent:profile,focus:h.focus};
  const p=b.actors[actor].agency;
  const training=(id,kind,priority,repeat=false)=>p.goals.push({id,intent:'cultivate-'+h.system,targetId:slug+'-'+kind,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:86400}:{})});
  if(arcane)training('ignite','ignite',95);
  training('awaken-lineage','awaken',90);
  training('civil-study','study',70,true);
  if(arcane)training('circulate','circulate',55,true);
 }
 const target=(kind,extra={})=>({location:place,progress:0,[h.system]:{law,kind,seconds:60,dc:1,...extra},kinshipAccess:{family:house}});
 if(arcane){b.targets[slug+'-ignite']=target('ignite');b.targets[slug+'-awaken']=target('awaken-arcane-trait',{subject:h.trait});b.targets[slug+'-study']=target('study-principle',{subject:'light',effort:1});b.targets[slug+'-circulate']=target('circulate',{effort:3});}
 else{b.targets[slug+'-awaken']=target('awaken-runic-trait',{subject:h.trait});b.targets[slug+'-study']=target('study-glyph',{subject:'light-illuminate'});}
}
