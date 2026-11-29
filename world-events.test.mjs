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
