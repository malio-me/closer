import {fieldProfile} from './wildlife-field-guide.mjs';
// Additional habitat, independent of the five opening wildlife districts.
export function griffinHighlands(h){
 const {batch,entity,link,fact,person,route,career}=h,b=batch(),region='crownwind-ridge',place='crownwind-trail',capital='asteria-capital',guide='guide-crownwind',griffin='wildlife-crownwind',sp='species-crownwind-griffin',ibex='species-sunhorn-ibex',grass='species-goldgrass',beetle='species-bronze-beetle',info='fact-'+region;
 b.entities[region]=entity('region','Crownwind Ridge','A highland grassland and nesting range.',[link('entity','asteria'),link('entity',place)]);
 b.entities[place]=entity('wilderness','Crownwind Trail','The lower approach to the ridge.',[link('entity',region)]);
 b.facts[info]=fact(region,'Crownwind Ridge supports griffins, ibex, beetles and hardy goldgrass.');
 b.worldScopes={[region]:{kind:'region',parent:'elyndra-world',locations:[place],fact:info,resistance:3}};
 b.wildSpecies={};
 const specs=[
 [sp,'Crownwind griffin','griffin','A territorial aerial predator of the ridge.',fieldProfile('predator','solitary',4,5,3,4,3)],
 [ibex,'Sunhorn ibex','ungulate','A herd grazer of highland slopes.',fieldProfile('grazer','herd',2,3,0,1,0)],
 [grass,'Goldgrass','plant','Hardy highland vegetation.',null],
 [beetle,'Bronze beetle','insect','A ground-dwelling grazer of goldgrass.',fieldProfile('grazer','colony',0,1,0,0,0)]
 ];
 for(const [id,name,family,description,profile] of specs){b.entities[id]=entity('species',name,description,[link('entity',region)]);b.facts['fact-'+id]=fact(id,name+': '+description);b.wildSpecies[id]={fact:'fact-'+id,family,...(profile?{fieldProfile:profile}:{})};}
 b.biospheres={[region]:{capacity:260,populations:{[sp]:8,[ibex]:36,[grass]:120,[beetle]:30},reproduction:{[sp]:1,[ibex]:2,[grass]:5,[beetle]:3},diet:{[sp]:{prey:ibex,daily:2},[ibex]:{prey:grass,daily:2},[beetle]:{prey:grass,daily:1}}}};
 person(b,{id:griffin,name:'Crownwind griffin of the lower ridge',location:place,age:8,story:'A territorial griffin hunting independently in the highlands.',traits:[40,70,75,20,10],share:['fact-'+sp]});
 const a=b.actors[griffin];a.living.origin='wildlife';a.living.health={hp:112,maxHp:112,injuries:[]};a.attribute=27;a.proficiency=4;a.wildlife={species:sp,region,anatomy:['head','torso','wings','legs','claws','beak'],aggressive:true};a.agency.shareable=[];a.agency.carePolicy='never';delete b.targets['greet-'+griffin];
 person(b,{id:guide,name:'Liora Windmere',location:capital,age:32,story:'A highland surveyor who studies animal territories and renewable materials.',traits:[72,86,82,65,57],job:career('surveying',['survey'],10,9),org:'guild-adventurers',share:[info,...specs.map(x=>'fact-'+x[0])]});
 for(const topic of [info,...specs.map(x=>'fact-'+x[0])])b.targets['read-'+guide+'-'+topic]={location:capital,progress:0,social:{npc:guide,kind:'request-knowledge',topic,seconds:300}};
 b.targets['road-crownwind']=route(capital,place,7200);b.targets['road-crownwind-return']=route(place,capital,7200);
 const attack=(actorId,opponent,damage,cost,requires=[])=>({location:place,progress:0,context:{actorId,description:'A direct encounter on Crownwind Ridge.',dc:1,cost,seconds:5,uses:1,requiresKnowledge:actorId==='a'?['fact-'+sp]:[],successFacts:[]},combat:{kind:'strike',opponent,damage,damageKind:'kinetic',fatal:true,repeatable:true,requires}});
 b.targets['crownwind-dive']=attack(griffin,'a',30,7,['wings','claws']);b.targets['crownwind-claw']=attack(griffin,'a',19,2,['claws']);b.targets['crownwind-strike']=attack('a',griffin,18,2);
 for(const [id,priority,cooldown] of [['crownwind-dive',97,30],['crownwind-claw',90,5]])a.agency.goals.push({id,intent:'attempt',targetId:id,motive:'survival',priority,repeat:true,done:false,cooldown});
 b.items={'crownwind-feather':{name:'Crownwind griffin feather',kind:'material'},'goldgrass-bundle':{name:'Goldgrass bundle',kind:'material'}};
 b.targets['crownwind-trophy']={location:place,progress:0,goods:{kind:'gather',cost:0,seconds:60,dc:0,uses:1,item:'crownwind-feather',quantity:1,carcass:{actor:griffin,species:sp},requiresKnowledge:['fact-'+sp]}};
 b.targets['crownwind-forage']={location:place,progress:0,goods:{kind:'gather',cost:2,seconds:1800,dc:8,uses:100,item:'goldgrass-bundle',quantity:1,harvest:{species:grass,individuals:1},requiresKnowledge:['fact-'+grass]}};
 b.targets['crownwind-sell']={location:capital,progress:0,goods:{kind:'sell',cost:0,seconds:300,dc:0,uses:100,item:'goldgrass-bundle',quantity:1,vendor:'market-asteria',price:3}};
 return b;
}
