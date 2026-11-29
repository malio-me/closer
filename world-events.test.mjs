import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerEvents,validateEvents,prepareEvent,advanceEvents,eventGoals,eventView} from './world-events.mjs';
function setup(){const s={time:0,revision:1,history:{},actors:{a:{knowledge:['notice']},b:{knowledge:[]}},world:{facts:{notice:{}}},goods:{items:{grain:{}},stocks:{market:{grain:9},a:{grain:2},b:{grain:2}}},targets:{deliver:{location:'port',progress:0,goods:{kind:'sell',vendor:'market',item:'grain',quantity:2,price:8,seconds:60,uses:1,requiresKnowledge:['notice']}}}};registerEvents(s,{worldEventLaws:{shortage:{name:'Grain order',location:'port',fact:'notice',stockOwner:'market',item:'grain',threshold:8,duration:120,response:'deliver'}}});validateEvents(s);return s;}
const q=(actorId='a',targetId='deliver')=>({actorId,targetId,intent:'sell',requestId:'delivery'});
test('event activation depends on actual stock, knowledge and time; expired events cannot be delivered',()=>{const s=setup();assert.equal(prepareEvent(s,q()).reason,'event-unavailable');assert.deepEqual(advanceEvents(s,q(),{success:false}),[]);s.goods.stocks.market.grain=8;s.time=10;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'open');validateEvents(s);assert.equal(eventGoals(s,s.actors.a).length,1);assert.equal(eventGoals(s,s.actors.b).length,0);assert.equal(eventView(s,'b').worldEvents,undefined);assert.equal(prepareEvent(s,q('b')).reason,'event-unavailable');s.time=71;assert.equal(prepareEvent(s,q()).reason,'event-unavailable');s.time=130;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'expired');validateEvents(s);assert.equal(eventGoals(s,s.actors.a).length,0);assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);});
test('event fulfillment has a real successful delivery journal and cannot be silently reassigned',()=>{const s=setup();s.goods.stocks.market.grain=8;s.revision++;advanceEvents(s,q('a','other'),{success:true});assert.equal(prepareEvent(s,q()),null);s.time=60;s.revision++;s.targets.deliver.goods.uses=0;s.goods.stocks.market.grain=10;const result={success:true,inventory:{kind:'sell'},revision:s.revision};result.worldEvents=advanceEvents(s,q(),result);s.history.delivery={result};validateEvents(s);assert.equal(eventView(s,'a').worldEvents[0].completedByYou,true);assert.equal(prepareEvent(s,q()).reason,'event-unavailable');s.worldEvents.shortage.actor='b';assert.throws(()=>validateEvents(s),/receipt/);});

test('a disrupted rift supply route and actual shortage jointly trigger a durable paid relief order',()=>{
 const s=setup();s.dimensionalRifts={supply:{opensAt:20,closesAt:100},alternate:{opensAt:0,closesAt:1000}};
 s.worldEventLaws.shortage.disruptionRift='supply';validateEvents(s);
 s.goods.stocks.market.grain=8;
 for(const time of [0,20,99]){s.time=time;s.revision++;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);}
 // Closure alone does not create a shortage.
 s.time=100;s.revision++;s.goods.stocks.market.grain=9;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);
 s.time=105;s.revision++;s.goods.stocks.market.grain=8;
 assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[{id:'shortage',status:'open'}]);
 assert.equal(s.worldEvents.shortage.openedAt,105);assert.equal(s.worldEvents.shortage.closesAt,225);validateEvents(s);
 assert.equal(eventView(s,'b').worldEvents,undefined);assert.equal(eventGoals(s,s.actors.a).length,1);assert.equal(prepareEvent(s,q()),null);
 // Delivery can come from any actual stock source; no crossing proof,
 // mandatory alternate route or automatic payment is fabricated by events.
 s.time=165;s.revision++;s.targets.deliver.goods.uses=0;s.goods.stocks.market.grain=10;
 const result={success:true,inventory:{kind:'sell'},revision:s.revision};result.worldEvents=advanceEvents(s,q(),result);s.history.delivery={result};validateEvents(s);
 const saved=JSON.parse(JSON.stringify(s));validateEvents(saved);assert.equal(eventView(saved,'a').worldEvents[0].completedByYou,true);
 assert.deepEqual(advanceEvents(saved,q('a','other'),{success:true}),[]);assert.equal(prepareEvent(saved,q()).reason,'event-unavailable');
 const unknown=structuredClone(saved);unknown.worldEventLaws.shortage.disruptionRift='missing';assert.throws(()=>validateEvents(unknown),/rift dependency/);
 const premature=structuredClone(saved);premature.worldEvents.shortage.openedAt=99;premature.worldEvents.shortage.closesAt=219;assert.throws(()=>validateEvents(premature),/invalid world event/);
});

test('seasonal supply only opens relief during a real closed phase; reopening preserves the historic order',()=>{
 const s=setup();s.dimensionalRifts={supply:{opensAt:20,closesAt:100,period:200}};
 s.worldEventLaws.shortage.disruptionRift='supply';s.goods.stocks.market.grain=8;
 for(const time of [0,20,99,220,299]){s.time=time;s.revision++;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);}
 s.time=300;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'open');validateEvents(s);
 s.time=410;s.revision++;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);
 // Reopening coincides with this finite order's expiry; no repeat order.
 s.time=420;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'expired');validateEvents(s);
 const saved=JSON.parse(JSON.stringify(s));validateEvents(saved);
 const falseHistory=structuredClone(saved);falseHistory.worldEvents.shortage.openedAt=299;falseHistory.worldEvents.shortage.closesAt=419;assert.throws(()=>validateEvents(falseHistory),/invalid world event/);
 s.time=500;s.revision++;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);
});

test('early natural collapse disrupts supply before the nominal closing time and keeps historic proof',()=>{
 const s=setup();s.dimensionalRifts={supply:{opensAt:20,closesAt:100,period:200,stability:{initial:60,loss:20,interval:10}}};s.worldEventLaws.shortage.disruptionRift='supply';s.goods.stocks.market.grain=8;
 s.time=49;s.revision++;assert.deepEqual(advanceEvents(s,q('a','other'),{success:true}),[]);
 s.time=50;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'open');validateEvents(s);
 s.time=170;s.revision++;assert.equal(advanceEvents(s,q('a','other'),{success:true})[0].status,'expired');
 s.time=220;s.revision++;validateEvents(s);assert.equal(s.worldEvents.shortage.openedAt,50);
});

import {fixture,resolve,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
test('civilian grievance opens a known service call, and real professional labour resolves it without a duplicate quest reward',()=>{
 let s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Healer');s.actors.a.attribute=50;
 const entity=name=>({kind:'institution',name,summary:'Local public institution.',links:[]});
 const official={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:[],living:ordinaryHuman('Steward'),agency:{personality:{ambition:50,diligence:80,caution:50,compassion:70,sociability:50},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:1,nextAt:0}}};
 const service={location:'yard',progress:0,context:{actorId:'a',description:'Run a public health clinic',dc:1,cost:0,seconds:60,uses:1,requiresKnowledge:['fact-clinic'],successFacts:[]},militaryRoutine:true,warfare:{kind:'civic-service',settlement:'town',org:'council',service:'public-health',credential:{profession:'healer',qualification:'licensed'},item:'supplies',amount:2,wage:4}};
 const input={entities:{council:entity('Council'),town:entity('Town')},facts:{'fact-clinic':{entityId:'town',text:'Public health service duties are posted.',kind:'fact',discovery:'narrative'}},actors:{steward:official},accounts:['council','town','a'],organisations:{council:{entryRole:'member',open:true,roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Steward',rank:1,permissions:['appoint','treasury']}},members:{steward:{role:'leader'}},objectives:{}}},professions:{healer:{skills:['care'],qualifications:['licensed'],levels:[{cp:0,title:'Healer'}]}},items:{grain:{name:'Grain',kind:'food'},supplies:{name:'Clinic supplies',kind:'material'}},stocks:{town:{grain:400,supplies:6},council:{}},civilianSettlements:{town:{name:'Town',location:'yard',founder:'council',food:'grain',population:100,storage:1000,productivity:10,governance:true}},targets:{clinic:service,join:{location:'yard',progress:0,organisation:{id:'council',kind:'join',seconds:1,cost:0,uses:1}},observe:{location:'yard',progress:0,context:{actorId:'a',description:'Observe the town',dc:1,cost:0,seconds:1,uses:1,requiresKnowledge:[],successFacts:[]}}},worldEventLaws:{health:{name:'Public health call',location:'yard',fact:'fact-clinic',settlement:'town',threshold:20,duration:600,response:'clinic'}}};
 const gm=(intent,inputs)=>resolve(s,{requestId:'gm-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs},'gm');
 const r=gm('gm-register',input);assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 const reveal=gm('gm-reveal',{actorId:'a',facts:['fact-clinic']});assert.equal(reveal.result.status,'committed',JSON.stringify(reveal.result));s=reveal.state;
 const request=(intent,targetId)=>({requestId:'p-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId});
 const step=(intent,targetId)=>{const o=resolve(s,request(intent,targetId),'player');assert.equal(o.result.status,'committed',JSON.stringify(o.result));s=o.state;return o.result;};
 s.economy.balances.town=20;
 step('join','join');assert.equal(s.worldEvents,undefined);
 s.civilianSettlements.town.governance.grievances=25;
 step('attempt','observe');assert.equal(s.worldEvents.health.status,'open');assert.equal(s.worldEvents.health.openingGrievances,25);
 assert.equal(view(s,'a','player').worldEvents[0].service,'public-health');assert.equal(eventView(s,'steward').worldEvents,undefined);
 assert.equal(resolve(s,request('attempt','clinic'),'player').result.reason,'civilian-capability');
 s.actors.a.career={healer:{cp:0,skills:['care'],qualifications:['licensed'],reputation:0}};
 const q=request('attempt','clinic'),out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 assert.equal(s.worldEvents.health.status,'resolved');assert.equal(s.goods.stocks.town.supplies,4);assert.equal(s.economy.balances.town,16);assert.equal(s.economy.balances.a,4);assert.equal(s.civilianSettlements.town.governance.grievances,22);
 assert.equal(out.result.worldEvents[0].status,'resolved');assert.deepEqual(resolve(s,q,'player'),{state:s,result:out.result});validate(s);
});
test('a civic call expiring does not prohibit the underlying ordinary service',()=>{
 const s=setup();s.civilianSettlements={town:{location:'port',governance:{grievances:30}}};
 s.targets.clinic={location:'port',progress:0,context:{actorId:'a',seconds:60,uses:1,requiresKnowledge:['notice']},warfare:{kind:'civic-service',settlement:'town',service:'public-health',wage:4}};
 s.actors.a.location='port';
 registerEvents(s,{worldEventLaws:{health:{name:'Clinic call',location:'port',fact:'notice',settlement:'town',threshold:20,duration:120,response:'clinic'}}});
 s.revision++;advanceEvents(s,q('a','other'),{success:true});validateEvents(s);
 assert.equal(eventGoals(s,s.actors.a).some(x=>x.targetId==='clinic'),true);assert.equal(eventGoals(s,s.actors.b).length,0);
 s.time=121;s.revision++;advanceEvents(s,q('a','other'),{success:true});validateEvents(s);
 assert.equal(s.worldEvents.health.status,'expired');assert.equal(prepareEvent(s,{...q('a','clinic'),intent:'attempt'}),null);assert.equal(eventGoals(s,s.actors.a).length,0);
});
