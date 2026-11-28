// Fresh-world activation of existing native refinement laws. All learning,
 // proofs, health, resource and action ownership remain in the native engine.
import {candidateSoulLaw} from './soul.mjs';
import {soulHeritage} from './soul-identity.mjs';
import {withSoulRefinement} from './soul-refinement.mjs';
export function soulFoundation(){
 const h=soulHeritage(2),law=withSoulRefinement({...candidateSoulLaw(2),name:'Continental Soul Cultivation',aptitudes:true,traits:h.traits});
 return [{inheritanceCatalog:h.inheritanceCatalog,supremeInheritances:h.supremeInheritances},{soulLaws:{'foundation-soul':law}}];
}
export function advancedArcaneSpells(){
 const spells={},components=['flame','lance','focus'];
 for(const [key,modifier,name,seconds] of [['extended','extend','Extended Flame Lance',4],['shaped','shape','Shaped Flame Lance',5],['stable','stabilize','Stabilized Flame Lance',6]]){
  components.push(modifier);spells['academy-'+key+'-lance']={law:'foundation-arcane',name,components:[...components],seconds};
 }
 return spells;
}
export function nativeAcademyExtension(region){
 const id=region.id,location=id+'-academy',affiliation={id:location,roles:['member','leader','assistant'],standing:1},targets={};
 function arc(key,kind,extra={}){targets[id+'-arcane-'+key]={location,progress:0,affiliation,arcane:{law:'foundation-arcane',kind,seconds:300,dc:8,...extra}};}
 for(let i=1;i<=5;i++){
  for(const family of ['channel','node','junction','affinity','formation'])arc('open-'+family+'-'+i,'open-structure',{subject:family+'-'+i});
  arc('circle-'+i,'advance-circle',{subject:i});
 }
 arc('focus','study-principle',{subject:'focus',effort:1});
 const spell='academy-focused-lance';
 for(const kind of ['weave','practice','prove'])arc('focused-'+kind,kind+'-spell',{subject:spell,...(kind==='practice'?{effort:1}:{})});
 for(const [key,subject] of [['extended','extend'],['shaped','shape'],['stable','stabilize']]){
  arc('principle-'+subject,'study-principle',{subject,effort:2});
  for(const kind of ['weave','practice','prove'])arc(key+'-'+kind,kind+'-spell',{subject:'academy-'+key+'-lance',...(kind==='practice'?{effort:2}:{})});
 }
 arc('barrier','form-mana-barrier');arc('dismiss-barrier','dismiss-mana-barrier');arc('assess','assess');arc('stabilize','stabilize',{effort:3});
 return {targets};
}
export function soulTraining(region,lawDef){
 const id=region.id,location=id+'-capital',law='foundation-soul',targets={};
 const add=(key,kind,su=0,extra={})=>{targets[id+'-soul-'+key]={location,progress:0,soul:{law,kind,seconds:120,cost:0,dc:8,su,...extra}};};
 add('awaken','awaken');add('meditate','meditate',0,{effort:10});add('assess','assess');add('stabilize','stabilize',1,{effort:10});
 for(let i=1;i<=6;i++)add('facet-'+i,'open-structure',1,{subject:'facet-'+i});
 for(let i=1;i<=6;i++)add('channel-'+i,'open-structure',1,{subject:'channel-'+i});
 add('study-perception','study-perception',1,{effort:4});add('perceive','perceive',2);add('fortify','fortify',3);
 add('study-resonance','study-resonance',1,{effort:4});add('resonate','resonate',4);
 add('ward','raise-soul-ward',10);add('lower-ward','lower-soul-ward');
 // These are native anatomy and finite sources, not awarded transformations.
 for(const family of ['node','anchor'])for(let i=1;i<=6;i++)add(family+'-'+i,'open-structure',lawDef.structureCost,{subject:family+'-'+i});
 add('veil-1','open-structure',lawDef.structureCost,{subject:'veil-1'});
 add('study-refinement','study-refinement',1,{effort:4});
 add('essence','gather-essence',0,{stock:180,effort:20});
 for(const [i,kind] of ['condense','core','palace','refine','projection','incarnation','multiplicity','dominion'].entries())add(kind,kind,lawDef.stageCosts[i+4],{seconds:3});
 for(const [i,kind] of ['project-soul','incarnate-soul','split-soul','raise-soul-domain'].entries())add(kind,kind,lawDef.manifestation.costs[i],{seconds:3,...(i<3?{subject:'anchor-'+(i+1)}:{})});
 return {targets};
}
export function runicWorkshop(h){
 const {batch,entity,link}=h,b=batch(),location='asteria-capital',store='continental-runic-supply',material='continental-inscription-plate',law='foundation-runic';
 b.entities[store]=entity('shop','Continental inscription supply','A finite stock of ordinary inscription plates for practical Runic instruction.',[link('entity',location),link('entity','guild-artificers')]);b.accounts.push(store);b.stocks[store]={[material]:12,'continental-inscription-core':6};
 b.targets['buy-continental-plate']={location,progress:0,goods:{kind:'buy',item:material,vendor:store,quantity:1,price:2,cost:0,seconds:60,dc:0,uses:12}};
 b.targets['buy-continental-core']={location,progress:0,goods:{kind:'buy',item:'continental-inscription-core',vendor:store,quantity:1,price:4,cost:0,seconds:60,dc:0,uses:6}};
 b.runicPatterns={};b.runicSites={};
 function action(key,kind,subject,extra={}){b.targets['continental-runic-'+key]={location,progress:0,runic:{law,kind,subject,seconds:120,dc:8,...extra}};}
 action('warm','study-glyph','thermal-warm');action('precision','study-glyph','precision-1');action('light','study-glyph','light-illuminate');action('reinforcement','study-glyph','reinforcement-1');
 for(const [i,glyphs] of [['1',['thermal-warm']],['2',['thermal-warm','precision-1']],['3',['thermal-warm','light-illuminate']],['4',['thermal-warm','light-illuminate']],['5',['thermal-warm','light-illuminate','precision-1','reinforcement-1']]]){
  const pattern='continental-warm-pattern-'+i,site='continental-inscription-bench-'+i;
  b.entities[site]=entity('object','Inscription bench '+i,'A fixed practical training substrate; no preexisting inscription or proven artifact.',[link('entity',location)]);
  b.runicPatterns[pattern]={law,name:['Warming inscription','Precision warming inscription','Combined warmth and light','Core-fed warmth and light','Reinforced core-fed inscription'][Number(i)-1],glyphs,material,...(Number(i)>=4?{core:'continental-inscription-core'}:{})};
  b.runicSites[site]={location,pattern};
  action('draft-'+i,'draft-pattern',pattern);action('practice-'+i,'practice-pattern',pattern);action('inscribe-'+i,'inscribe',site);
  b.targets['continental-runic-prove-'+i]={location,progress:0,context:{actorId:'a',description:'Demonstrate a working warming inscription.',dc:8,cost:0,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},runicUse:{site,application:'warm'}};
  action('order-'+i,'advance-order',Number(i));action('calibrate-'+i,'calibrate-artifact',site);
  if(Number(i)>=4)action('charge-'+i,'charge-core',site,{amount:20});
  action('repair-'+i,'repair-artifact',site);
 }
 return b;
}
