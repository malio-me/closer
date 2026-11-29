// First inhabited higher-realm slice. The existing natural Glassreach rift,
// stock deposit, travel and actor owners remain authoritative. These initial
// classifications are authored candidates, not universal entry ranks or buffs.
import {mortalBody} from './species.mjs';
export function glassreachCivilization(h){
 const {batch,entity,link,fact,person,career,route}=h,b=batch();
 const realm='glassreach-realm',world='glassreach-world',region='glassreach-region',basin='glassreach-basin',haven='glassreach-haven',ridge='glassreach-ridge',market='market-glassreach',clerk='glassreach-surveyor',flora='species-glassreach-moss';
 const add=(id,kind,name,summary,links=[])=>{b.entities[id]=entity(kind,name,summary,links);b.facts['fact-'+id]=fact(id,summary);return 'fact-'+id;};
 const rf=add(realm,'realm','Glassreach Realm','A higher Dense-Matter realm in the World Lattice; ambient aether is rich and the spatial fabric dense. Sheltered places support ordinary inhabitants.',[link('entity',basin)]);
 const wf=add(world,'world','Glassreach World','A mapped world within the Glassreach Realm.',[link('entity',realm)]);
 const rg=add(region,'region','Glassreach Basin District','A sheltered basin, settled haven and exposed crystal ridge; local routes differ in accessibility.',[link('entity',world),link('entity',basin)]);
 const hf=add(haven,'city','Glassreach Haven','A small permanent surveying and trading settlement reached from the basin by a sheltered causeway.',[link('entity',region)]);
 const sf=add(ridge,'wilderness','Silverglass Ridge','A steep exposed ridge; an ordinary switchback and a short rock-climbing ascent both reach its surveyed ledge.',[link('entity',region)]);
 const mf=add(market,'market','Glassreach Exchange','The local exchange buys resonant quartz in lots of two for five coins and sells two units of Highmere grain for four coins, subject to actual stock and treasury.',[link('entity',haven)]);
 const ff=add(flora,'species','Glassreach crystal moss','A native moss adapted to mineral-rich stone and aether.',[link('entity',region)]);
 const miner='glassreach-prospector',ore='glassreach-resonant-quartz',vein='glassreach-quartz-vein',pick='glassreach-quarry-pick',grain='highmere-grain',relief='glassreach-grain-relief',delivery='glassreach-relief-delivery';
 const notice=add(relief,'event-notice','Glassreach Seasonal Grain Relief','When the outward seasonal passage is closed and the exchange has eight grain units or fewer, it opens a single three-day relief order for two units at eight coins.',[link('entity',market)]);
 const trade='fact-glassreach-trade';
 b.facts[trade]=fact(market,'The Glassreach Exchange sells two resonant quartz for seven coins; the Asterian exchange buys two for eleven and resells received quartz at fourteen to twenty-one coins depending on available stock. Ordinary grain imports pay three coins per two units in Glassreach; emergency relief remains separately funded. Cargo must actually reach the exchange; the seasonal rift does not provide automatic carriage.');
 b.items={[pick]:{name:'Glassreach quarry pick',kind:'tool'}};
 const supplier='glassreach-quarry-supply',supplies=add(supplier,'market','Basin Quarry Supply','A finite local supply of working equipment and grain at the surveyed basin.',[link('entity',basin)]);
 b.accounts.push(supplier);b.stocks[supplier]={[pick]:1,[grain]:2};
 b.worldScopes={
  [realm]:{kind:'realm',fact:rf,resistance:4,realmProfile:{stratum:'higher',category:'dense-matter',aether:'rich',fabric:'dense'}},
  [world]:{kind:'world',parent:realm,fact:wf,resistance:4},
  [region]:{kind:'region',parent:world,fact:rg,resistance:3,locations:[basin,haven,ridge]}
 };
 b.wildSpecies={[flora]:{fact:ff,family:'moss'}};
 b.biospheres={[region]:{capacity:120,populations:{[flora]:60},abstract:true}};
 b.targets['survey-glassreach-atlas']={location:'asteria-capital',progress:0,context:{actorId:'a',description:'Study published World Lattice surveys of Glassreach and the sheltered route to its haven.',dc:1,cost:0,seconds:30,uses:1,requiresKnowledge:[],successFacts:[rf,wf,rg,hf,sf,trade]}};
 const leg=(id,from,to,seconds,knowledge,natural)=>{const t=route(from,to,seconds);t.travel.knowledge=knowledge;if(natural)t.travel.natural=natural;b.targets[id]=t;};
 leg('road-glassreach-haven',basin,haven,600,hf);
 leg('road-glassreach-basin',haven,basin,600,hf);
 leg('road-glassreach-ridge',haven,ridge,1800,sf);
 leg('road-glassreach-ridge-return',ridge,haven,1800,sf);
 leg('climb-glassreach-ridge',haven,ridge,300,sf,['climb-rock']);
 // No new cross-realm road. Enter and leave through the existing native rift
 // or another legitimately established traversal law, not by knowing a map.
 b.accounts.push(market);b.stocks[market]={'highmere-grain':12};
 b.targets['glassreach-buy-grain']={location:haven,progress:0,goods:{kind:'buy',item:'highmere-grain',vendor:market,quantity:2,price:4,cost:0,seconds:60,dc:0,uses:6,requiresKnowledge:[mf]}};
 b.targets['glassreach-sell-quartz']={location:haven,progress:0,goods:{kind:'sell',item:'glassreach-resonant-quartz',vendor:market,quantity:2,price:5,cost:0,seconds:60,dc:0,uses:12,requiresKnowledge:[mf]}};
 // Both expeditions and residents draw on the same registered vein.
 // Tool ownership and a known local anchor are required; native traversal
 // history is neither fabricated nor required of residents already present.
 b.targets['glassreach-local-quarry']={location:basin,progress:0,goods:{kind:'gather',item:ore,vendor:vein,quantity:2,price:0,cost:1,seconds:180,dc:0,uses:12,rift:'glassreach-rift-outward',riftAccess:'local',requiresKnowledge:['fact-glassreach-lattice','fact-'+vein],tools:{[pick]:1}},physical:{requires:['grip'],onSuccess:{damage:10,damageKind:'environment'}}};
 b.targets['glassreach-buy-quartz']={location:haven,progress:0,goods:{kind:'buy',item:ore,vendor:market,quantity:2,price:7,cost:0,seconds:60,dc:0,uses:12,requiresKnowledge:[trade]}};
 b.targets['asteria-import-quartz']={location:'asteria-capital',progress:0,goods:{kind:'sell',item:ore,vendor:'market-asteria',quantity:2,price:11,cost:0,seconds:300,dc:0,uses:12,requiresKnowledge:[trade]}};
 b.targets['asteria-buy-imported-quartz']={location:'asteria-capital',progress:0,goods:{kind:'buy',item:ore,vendor:'market-asteria',quantity:2,price:14,cost:0,seconds:60,dc:0,uses:12,requiresKnowledge:[trade],market:{stockTarget:6,minPercent:100,maxPercent:150}}};
 b.targets['glassreach-import-grain']={location:haven,progress:0,goods:{kind:'sell',item:grain,vendor:market,quantity:2,price:3,cost:0,seconds:60,dc:0,uses:12,requiresKnowledge:[trade]}};
 b.targets[delivery]={location:haven,progress:0,goods:{kind:'sell',item:grain,vendor:market,quantity:2,price:8,cost:0,seconds:300,dc:0,uses:1,requiresKnowledge:[notice]}};
 b.worldEventLaws={[relief]:{name:'Glassreach Seasonal Grain Relief',location:haven,fact:notice,stockOwner:market,item:grain,threshold:8,duration:259200,response:delivery,disruptionRift:'glassreach-rift-outward'}};
 b.targets['glassreach-exchange-duty']={location:haven,progress:0,profession:{kind:'work',profession:'commerce',minimumCP:0,cost:1,seconds:3600,dc:10,cp:1,uses:365,requiresSkills:['accounting'],requiresQualifications:[],wage:1,fee:0,employer:market,reputation:1,development:{skills:['accounting'],challenge:55}}};
 person(b,{id:clerk,name:'Ilyra Venn',location:haven,age:36,story:'A resident survey clerk of Glassreach Haven who earns a wage maintaining the exchange records and knows the local routes.',traits:[58,86,75,56,66],job:career('commerce',['accounting'],12,8),org:market,goal:'glassreach-exchange-duty',share:[rf,wf,rg,hf,sf,mf,ff,trade,notice]});
 b.targets['read-glassreach-exchange']={location:haven,progress:0,social:{npc:clerk,kind:'request-knowledge',topic:mf,seconds:60}};
 b.targets['read-'+relief]={location:haven,progress:0,social:{npc:clerk,kind:'request-knowledge',topic:notice,seconds:60}};
 b.targets['read-glassreach-trade']={location:haven,progress:0,social:{npc:clerk,kind:'request-knowledge',topic:trade,seconds:60}};
 person(b,{id:miner,name:'Dorran Flintvein',location:basin,age:42,story:'A resident dwarf prospector who works the shared quartz vein and sells his own stock at the exchange. He buys his equipment and maintains a small grain reserve.',traits:[72,85,66,65,54],job:career('commerce',['accounting'],8,5),org:market,share:[rf,wf,rg,hf,mf,trade,notice,'fact-glassreach-lattice','fact-'+vein]});
 b.actors[miner].living=mortalBody('Dorran Flintvein','dwarf');
 // Actors begin with empty stock by shared registration law. The resident
 // must buy these finite supplies through ordinary paid goods transactions.
 b.targets['glassreach-buy-pick']={location:basin,progress:0,goods:{kind:'buy',item:pick,vendor:supplier,quantity:1,price:2,cost:0,seconds:60,dc:0,uses:1,requiresKnowledge:[supplies]}};
 b.targets['glassreach-buy-reserve']={location:basin,progress:0,goods:{kind:'buy',item:grain,vendor:supplier,quantity:2,price:2,cost:0,seconds:60,dc:0,uses:1,requiresKnowledge:[supplies]}};
 b.actors[miner].knowledge.push(supplies);b.actors[miner].agency.shareable.push(supplies);
 b.actors[miner].agency.goals.push({id:'purchase-pick',intent:'buy',targetId:'glassreach-buy-pick',motive:'growth',priority:99,repeat:false,done:false},{id:'purchase-reserve',intent:'buy',targetId:'glassreach-buy-reserve',motive:'growth',priority:98,repeat:false,done:false});
 b.actors[miner].agency.goals.push({id:'sell-quartz',intent:'sell',targetId:'glassreach-sell-quartz',motive:'growth',priority:95,repeat:true,done:false},{id:'quarry-quartz',intent:'gather',targetId:'glassreach-local-quarry',motive:'growth',priority:70,repeat:true,done:false});
 return b;
}
