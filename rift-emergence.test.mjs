import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,resolve,validate,view} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {candidateDimensionalLaw,withIntermediateDimensional} from './dimensional.mjs';
import {decode} from './cloud-adapter.mjs';
import {scopeTotals} from './world-scope.mjs';
function setup(){
 let s=fixture('emergence-test');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Surveyor');s.actors.a.attribute=50;
 const req={requestId:'register-source',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{source:{kind:'object',name:'Source landmark',summary:'A potential natural source.',links:[]}},facts:{'fact-source':{entityId:'source',text:'Source landmark.',kind:'fact',discovery:'resolved'}},dimensionalLaws:{da:withIntermediateDimensional(candidateDimensionalLaw())},dimensionalAnchors:{source:{law:'da',location:'yard',fact:'fact-source',emergence:{key:'violet-dawn',opensAt:12,closesAt:72,period:100,stability:{initial:80,loss:20,interval:10},profile:{stratum:'higher',category:'violet-dawn',aether:'rich',fabric:'variable'}}}},targets:{wait:{location:'yard',progress:0},wait2:{location:'yard',progress:0}},accounts:['a'],stocks:{a:{}}}};
 const invalid=structuredClone(req);invalid.inputs.dimensionalAnchors.source.emergence.profile.category='not valid';assert.equal(resolve(s,invalid,'gm').result.status,'rejected');
 const out=resolve(s,req,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));return out.state;
}
const base='natural-violet-dawn',q=(s,intent,targetId)=>({requestId:'act-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId});
function act(s,intent,targetId){const request=q(s,intent,targetId),out=resolve(s,request,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.deepEqual(resolve(out.state,request,'player').result,out.result);validate(out.state);return out;}
test('ordinary elapsed actions autonomously create one durable natural frontier, without disclosing distant facts',()=>{
 let s=setup();assert.equal(s.dimensionalRifts?.[base+'-out'],undefined);
 s=act(s,'practice','wait').state;assert.equal(s.time,6);assert.equal(s.worldScopes?.[base+'-realm'],undefined);
 const before=structuredClone(s),request=q(s,'practice','wait2'),out=act(s,'practice','wait2');s=out.state;assert.equal(s.time,12);
 assert.deepEqual(resolve(before,request,'player'),out);
 assert.equal(s.dimensionalRifts[base+'-out'].opensAt,12);assert.equal(s.dimensionalRifts[base+'-back'].from,base+'-anchor');
 assert.equal(s.worldScopes[base+'-region'].locations[0],base+'-landing');assert.deepEqual(scopeTotals(s,base+'-realm'),{capacity:100,population:0,species:{}});
 assert.equal(view(s,'a','player').knownRifts,undefined);assert.equal(view(s,'a','player').knownRealms.length,0);
 assert.deepEqual(view(s,'a','player').localSurveys.map(x=>x.targetId),[base+'-survey-out']);
 const hp=s.actors.a.living.health.hp;s=act(s,'attempt',base+'-survey-out').state;assert.equal(s.actors.a.living.health.hp,hp-6);
 assert.equal(view(s,'a','player').knownRifts[0].id,base+'-out');assert.equal(view(s,'a','player').knownRealms.length,0);
 assert.equal(resolve(s,q(s,'attempt',base+'-survey-site'),'player').result.reason,'access');
 assert.equal(resolve(s,q(s,'attempt',base+'-survey-out'),'player').result.reason,'already-surveyed');
 assert.equal(resolve(s,q(s,'cultivate-dimensional',base+'-cross-out'),'player').result.reason,'dimensional-capability');
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
 // Local explorer fixture deliberately supplies presence, not traversal
 // proof. Site discovery and extraction work even after natural collapse.
 s.time=52;s.actors.a.location=base+'-landing';const stock=s.goods.stocks[base+'-deposit'][base+'-ore'];
 assert.deepEqual(view(s,'a','player').localSurveys.map(x=>x.targetId),[base+'-survey-site']);
 s=act(s,'attempt',base+'-survey-site').state;assert.equal(view(s,'a','player').knownRealms[0].id,base+'-realm');
 s=act(s,'gather',base+'-gather').state;assert.equal(s.goods.stocks[base+'-deposit'][base+'-ore'],stock-2);
 assert.equal(s.goods.stocks.a[base+'-ore'],2);assert.equal(s.dimensional?.a,undefined);
 assert.equal(s.dimensionalRifts[base+'-out'].opensAt,12);assert.equal(Object.keys(s.dimensionalRifts).length,2);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});
test('reserved natural identities cannot be overwritten and missed first openings do not reset destinations',()=>{
 let s=setup();const req={requestId:'collision',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs:{entities:{[base+'-realm']:{kind:'realm',name:'Collision',summary:'Invalid collision.',links:[]}}}};
 assert.equal(resolve(s,req,'gm').result.status,'rejected');
 s.time=80;s=act(s,'practice','wait').state;assert.equal(s.dimensionalRifts[base+'-out'].opensAt,12);
 assert.equal(view(s,'a','player').localSurveys,undefined);const stock=structuredClone(s.goods.stocks);
 s.time=112;s=act(s,'practice','wait2').state;assert.deepEqual(s.goods.stocks,stock);
 assert.equal(view(s,'a','player').localSurveys[0].targetId,base+'-survey-out');validate(s);
});
