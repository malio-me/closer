import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,validate} from './engine.mjs';
import {executeGameplay,prepareGameplay,reconcileGameplay,inspectGameplay} from './gameplay.mjs';
const q={requestId:'one',campaignId:'alpha',expectedRevision:0,actorId:'a',intent:'practice',targetId:'stone',rulesVersion:'b02b'};
function provider(s=fixture('alpha'),mode='normal'){
 let state=s,revision=0,writes=0;
 return {read:async()=>({text:JSON.stringify(state),revision:String(revision)}),replace:async(r,b,a)=>{if(r!==String(revision)||b!==JSON.stringify(state)||mode==='before')throw Error('conflict');state=JSON.parse(a);validate(state);revision++;writes++;if(mode==='after')throw Error('lost acknowledgement');},writes:()=>writes};
}
test('gameplay resolves one action with atomic provider commit and never repeats a committed action',async()=>{
 const p=provider();const first=await executeGameplay(p,q,'player',{worldTurns:0});assert.equal(first.status,'committed');assert.equal(first.receiptRevision,1);assert.equal(first.action.windows[0].rows[0].value,'-10');assert.equal(first.current.revision,1);const after=await p.read();
 assert.deepEqual(await executeGameplay(p,q,'player',{worldTurns:5}),first);assert.deepEqual(await p.read(),after);assert.equal(p.writes(),1);
 assert.equal((await executeGameplay(p,{...q,requestId:'different'},'player')).reason,'revision');assert.equal(p.writes(),1);
});
test('gameplay reconciles lost acknowledgement and fails closed on absent commit',async()=>{
 const after=provider(fixture('alpha'),'after'),before=provider(fixture('alpha'),'before');
 assert.equal((await executeGameplay(after,q,'player')).status,'committed');assert.equal(after.writes(),1);await assert.rejects(executeGameplay(before,q,'player'),/unconfirmed/);assert.equal(before.writes(),0);
 const snap=await before.read();assert.throws(()=>reconcileGameplay(snap,q,'player'),/unconfirmed/);assert.throws(()=>inspectGameplay(snap,'alpha','other','a'),/unauthorized/);assert.equal(prepareGameplay(snap,q,'other').result.reason,'gameplay-scope');assert.throws(()=>prepareGameplay(snap,q,'player',{worldTurns:6}),/budget/);
});
