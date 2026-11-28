import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
const fresh=(discipline,region)=>createStartingWorld({campaignId:'native-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline}});
function harness(s){s.actors.a.attribute=100;return {get state(){return s;},act(intent,targetId){const q={requestId:'native-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;},step(intent,targetId){const r=this.act(intent,targetId);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));return r;}};}
test('ordinary dimensional enrollment starts unawakened and requires native evidence before orientation',()=>{
 const h=harness(fresh('dimensional','asteria'));assert.equal(h.state.dimensionalLaws['foundation-dimensional'].maxAttainment,19);assert.equal(h.state.dimensionalLaws['foundation-dimensional'].refinementLaw.version,1);
 assert.deepEqual(h.state.dimensional.a.proofs,[]);assert.equal(h.act('attempt','spatial-orient').status,'rejected');h.step('cultivate-dimensional','spatial-awaken');
 assert.deepEqual(h.state.dimensional.a.open,['nucleus-1']);assert.equal(h.state.dimensional.a.proofs.length,1);
 h.step('cultivate-dimensional','spatial-axis-1');assert.ok(h.state.dimensional.a.open.includes('axis-1'));assert.equal(h.act('attempt','spatial-orient').status,'rejected');
 h.step('attempt','survey-spatial-asteria');assert.ok(h.state.actors.a.knowledge.includes('fact-continental-spatial-anchor-asteria'));assert.equal(h.act('cultivate-dimensional','spatial-attune-asteria').status,'rejected');
});
test('Genesis perception and nutrient-backed charge use the real native resource and stock owners',()=>{
 const h=harness(fresh('transmutation','elaris'));assert.equal(h.state.transmutationLaws['foundation-transmutation'].maxStage,17);assert.equal(h.state.transmutationLaws['foundation-transmutation'].refinementLaw.version,1);
 assert.deepEqual(h.state.transmutation.a.proofs,[]);assert.equal(h.act('cultivate-transmutation','genesis-attune').status,'rejected');
 h.step('attempt','genesis-perceive');assert.deepEqual(h.state.transmutation.a.open,['genesis-core']);assert.equal(h.state.transmutation.a.proofs.length,1);
 assert.equal(h.act('cultivate-transmutation','genesis-nourish').status,'rejected');h.step('buy','buy-genesis-nutrient-fruit');h.step('cultivate-transmutation','genesis-nourish');assert.equal(h.state.goods.stocks.a['genesis-nutrient-fruit'],undefined);
 const before=h.state.transmutation.a.metabolic;h.step('cultivate-transmutation','genesis-charge');assert.ok(h.state.transmutation.a.metabolic<before);assert.ok(h.state.transmutation.a.gcu>0);assert.equal(h.state.transmutation.a.proofs.length,1);
});
test('Covenant player can perceive a real spirit but cannot claim unoffered communion or attunement',()=>{
 const h=harness(fresh('covenant','elaris'));assert.equal(h.state.covenantLaws['foundation-covenant'].maxGrade,15);assert.equal(h.state.covenantLaws['foundation-covenant'].refinementLaw.version,1);
 assert.deepEqual(h.state.covenant.a.proofs,[]);h.step('cultivate-covenant','root-perceive');assert.deepEqual(h.state.covenant.a.proofs,['perception']);assert.equal(h.state.covenant.a.perceived,'root-echo');
 assert.equal(h.act('cultivate-covenant','root-receive-song').status,'rejected');assert.equal(h.act('cultivate-covenant','root-attune').status,'rejected');assert.equal(h.act('cultivate-covenant','root-offer-player-song').status,'rejected');
 assert.ok(h.state.actors['root-echo'].agency.goals.some(g=>g.targetId==='root-offer-player-song'));assert.equal(h.state.spiritMessages?.a,undefined);
});

test('Rootwater mutual defence requires separately paid and accepted terms and does not seed a usable counter',()=>{
 const s=fresh('covenant','elaris'),p=s.covenantPacts['root-player-pact'];validate(s);
 assert.equal(p.initiator,'a');assert.equal(p.spirit,'root-echo');assert.equal(p.state,undefined);
 assert.ok(s.actors[p.spirit].agency.goals.some(x=>x.targetId==='root-player-accept'));
 assert.ok(s.actors[p.spirit].knowledge.includes(p.fact));assert.ok(!s.actors.a.knowledge.includes(p.fact));
 const h=harness(s);assert.equal(h.act('cultivate-covenant','root-player-seal').status,'rejected');
 assert.equal(h.act('attempt','root-player-harmony-counter').status,'rejected');
 assert.equal(h.act('attempt','root-player-cooperative-counter').status,'rejected');
 assert.equal(h.state.covenant.a.cru,0);assert.equal(h.state.covenant.a.proofs.length,0);
});
