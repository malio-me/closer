import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerJustice,validateJustice,prepareJustice,applyJustice,justiceView} from './justice.mjs';
const actor=()=>({knowledge:['law-fact'],living:{health:{hp:100,maxHp:100}}});
const context=actorId=>({location:'port',progress:0,context:{actorId,uses:1,requiresKnowledge:['law-fact']}});
function setup(){
 const s={time:0,revision:1,history:{},actors:{seller:actor(),inspector:actor(),judge:actor(),outsider:actor()},world:{facts:{'law-fact':{entityId:'court'}}},organisations:{court:{roles:{inspect:{permissions:['command']},judge:{permissions:['appoint']}},members:{inspector:{role:'inspect'},judge:{role:'judge'}}}},economy:{balances:{seller:10,court:20}},targets:{sale:{location:'port',progress:0,goods:{kind:'sell',uses:1,price:8}},investigate:context('inspector'),adjudicate:context('judge'),pay:context('seller')}};
 registerJustice(s,{justiceLaws:{law:{jurisdiction:'court',location:'port',fact:'law-fact',fine:6}},justiceActions:{sale:{law:'law',kind:'offense'},investigate:{law:'law',kind:'investigate',offense:'sale'},adjudicate:{law:'law',kind:'adjudicate',offense:'sale'},pay:{law:'law',kind:'pay',offense:'sale'}}});validateJustice(s);return s;
}
const q=(actorId,targetId,intent='attempt')=>({actorId,targetId,intent,requestId:targetId});
function act(s,who,id,result={success:true}){
 const request=q(who,id,id==='sale'?'sell':'attempt');assert.equal(prepareJustice(s,request),null);s.revision++;s.time++;
 if(id==='sale')s.targets.sale.goods.uses=0;
 const justice=applyJustice(s,request,result);s.history[id]={result:{...result,justice,revision:s.revision}};validateJustice(s);return justice;
}
const sold=()=>{const s=setup();act(s,'seller','sale',{success:true,inventory:{kind:'sell'}});return s;};
test('justice registration cannot retroactively criminalise a completed sale; cases require matching action receipts',()=>{
 const s=sold();assert.equal(justiceView(s,'outsider').justiceCases,undefined);assert.equal(justiceView(s,'inspector').justiceCases,undefined);
 assert.throws(()=>registerJustice(s,{justiceActions:{sale:{law:'law',kind:'offense'}}}),/registration/);
 const damaged=structuredClone(s);delete damaged.history.sale;assert.throws(()=>validateJustice(damaged),/receipt/);
 const tampered=structuredClone(s);tampered.justiceCases.sale.suspect='outsider';assert.throws(()=>validateJustice(tampered),/receipt/);
});
test('judgment requires independent officials and unpaid fines persist without fabricated debt settlement',()=>{
 const s=sold();assert.equal(prepareJustice(s,q('judge','adjudicate')).reason,'justice-capability');assert.equal(prepareJustice(s,q('seller','investigate')).reason,'justice-capability');
 act(s,'inspector','investigate');assert.equal(justiceView(s,'inspector').justiceCases[0].status,'investigated');act(s,'judge','adjudicate');assert.equal(s.economy.balances.seller,10);
 s.economy.balances.seller=5;assert.equal(prepareJustice(s,q('seller','pay')).reason,'justice-funds');assert.equal(s.justiceCases.sale.status,'assessed');assert.equal(s.economy.balances.court,20);
 s.economy.balances.seller=10;act(s,'seller','pay');assert.equal(s.economy.balances.seller,4);assert.equal(s.economy.balances.court,26);assert.equal(prepareJustice(s,q('seller','pay')).reason,'justice-capability');
});
