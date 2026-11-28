// Opening wilderness geography and living populations. No Beastbound canon.
export const wildRegions=[
 ['valedorn','Willowfen March','Mara Fenwick','reedhart','Reedhart','ungulate','fen-reed','Fen silverreed','plant','reedhart-hide','Reedhart hide',38,80,90],
 ['asteria','Glasswind Escarpment','Teren Vale','glasswing','Glasswing drake','drake','star-thistle','Star thistle','plant','glasswing-scale','Glasswing scale',22,64,80],
 ['dravaryn','Whitefang Pass','Bryn Keld','frostmaw','Frostmaw wolf','wolf','winter-moss','Winter moss','plant','frostmaw-pelt','Frostmaw pelt',24,80,120],
 ['lythria','Saltglass Coast','Iona Gull','tideclaw','Tideclaw crab','crustacean','salt-kelp','Salt kelp','plant','tideclaw-shell','Tideclaw shell',44,90,100],
 ['elaris','Elderroot Wilds','Sera Ashleaf','thornstag','Thornstag','ungulate','moonleaf','Moonleaf','plant','thornstag-antler','Thornstag antler',30,100,110]
];
export function wildernessBatch(h){
 const {batch,entity,link,fact,person,career,route}=h,b=batch();b.items={};b.worldScopes={};b.wildSpecies={};b.biospheres={};
 for(const [id,name,kind,parent] of [['elyndra-realm','Mortal Realm','realm'],['elyndra-world','Elyndra','world','elyndra-realm']]){
  b.entities[id]=entity(kind,name,'Shared ecological scope of the mortal world.');const info='fact-'+id;b.facts[info]=fact(id,name+' contains distinct regional ecologies.');
  b.worldScopes[id]={kind,...(parent?{parent}:{}),fact:info,resistance:2};
 }
 for(const [region,name,guide,animal,animalName,family,plant,plantName,plantFamily,drop,dropName,n,m,cap] of wildRegions){
  const scope='wild-'+region,place=scope+'-site',capital=region+'-capital',guideId='guide-'+region,info='fact-'+scope,market='market-'+region,animalFact='fact-species-'+animal,plantFact='fact-species-'+plant;
  b.entities[scope]=entity('region',name,'A wilderness district with independently tracked wildlife and plant populations.',[link('entity',region),link('entity',place),link('entity',region+'-ruin')]);
  b.entities[place]=entity('wilderness',name+' trail','A known access route into the wilderness district.',[link('entity',scope)]);
  b.facts[info]=fact(scope,'The '+name+' trail provides access to local wilderness resources and the neighbouring ruin. Population numbers are not automatically public.');
  for(const [species,label,fam,description] of [[animal,animalName,family,'A local wild animal; hunting depends on a viable population.'],[plant,plantName,plantFamily,'A local living plant resource; collection removes actual specimens.']]){
   const id='species-'+species,f='fact-'+id;b.entities[id]=entity('species',label,description,[link('entity',scope)]);b.facts[f]=fact(id,label+': '+description);b.wildSpecies[id]={fact:f,family:fam};
  }
  b.worldScopes[scope]={kind:'region',parent:'elyndra-world',locations:[place,region+'-ruin'],fact:info,resistance:2};
  b.biospheres[scope]={capacity:n+m+cap,populations:{['species-'+animal]:n,['species-'+plant]:m},reproduction:{['species-'+animal]:1,['species-'+plant]:2}};
  b.items[drop]={name:dropName,kind:'material'};b.items[plant]={name:plantName,kind:'material'};
  const harvest=(id,species,item,dc)=>({location:place,progress:0,goods:{kind:'gather',cost:2,seconds:1800,dc,uses:100,item,quantity:1,harvest:{species:'species-'+species,individuals:1},requiresKnowledge:['fact-species-'+species]}});
  b.targets[scope+'-hunt']=harvest(scope+'-hunt',animal,drop,12);b.targets[scope+'-forage']=harvest(scope+'-forage',plant,plant,8);
  const sell=(item,price)=>({location:capital,progress:0,goods:{kind:'sell',cost:0,seconds:300,dc:0,uses:100,item,quantity:1,vendor:market,price}});
  b.targets[scope+'-sell-hide']=sell(drop,5);b.targets[scope+'-sell-plant']=sell(plant,2);
  b.targets['road-'+scope]=route(capital,place,3600);b.targets['road-'+scope+'-return']=route(place,capital,3600);
  b.targets['road-'+scope+'-ruin']=route(place,region+'-ruin',1800);b.targets['road-'+scope+'-ruin-return']=route(region+'-ruin',place,1800);
  person(b,{id:guideId,name:guide,location:capital,age:29,story:guide+' surveys '+name+' and trades recovered local materials.',traits:[75,84,81,65,59],job:career('surveying',['survey'],9,8),org:'guild-adventurers',share:[info,animalFact,plantFact]});
  const a=b.actors[guideId].agency;
  // Sale is preferred when stock exists; the same actor must travel to collect
  // and deliver. No duplicate vendor inventory stands in for living populations.
  a.goals.push(...[['sell-hide','sell',99,animalFact],['hunt','gather',85,animalFact],['sell-plant','sell',75,plantFact],['forage','gather',70,plantFact]].map(([k,intent,priority,requiresKnowledge])=>({id:k,intent,targetId:scope+'-'+k,motive:'growth',priority,repeat:true,done:false,cooldown:3600,requiresKnowledge})));
  for(const topic of [info,animalFact,plantFact])b.targets['read-'+guideId+'-'+topic]={location:capital,progress:0,social:{npc:guideId,kind:'request-knowledge',topic,seconds:300}};
 }
 return b;
}
