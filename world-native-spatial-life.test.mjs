import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
const fresh=(discipline,region)=>createStartingWorld({campaignId:'native-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline}});
function harness(s){s.actors.a.attribute=100;return {get state(){return s;},npc(actorId){const q={requestId:'native-npc-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent:'npc-turn',targetId:actorId};const r=resolve(s,q,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);return r.result;},learn(facts){if(!facts.length)return;const q={requestId:'native-learn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts}};const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);},act(intent,targetId){const q={requestId:'native-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;},step(intent,targetId){const r=this.act(intent,targetId);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));return r;}};}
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

test('Spatial practitioner earns Passage and Boundary through local lattice proofs and compares actual field folding delivery',ctx=>{
 const s=fresh('dimensional','asteria');
 // Fund only the shared mana fixture for this long trajectory. No native
 // attainment, lattice structure, knowledge, anchor or SRU is pre-seeded.
 // Restore ordinary shared mana through the actual settlement rest action.
 const h=harness(s),m=()=>h.state.dimensional.a,l=s.dimensionalLaws['foundation-dimensional'],step=k=>{while(h.state.actors.a.mana<20)h.step('rest','mana-rest-'+h.state.actors.a.location);return h.step('cultivate-dimensional','spatial-'+k);};
 const refill=(n=16)=>{if(m().strain>=12)step('stabilize-deep');for(let i=0;m().sru<n&&i<20;i++)step('recover-deep');assert.ok(m().sru>=n);};
 const opens=(g,n)=>{for(let i=1;i<=n;i++)if(!m().open.includes(g+'-'+i)){refill();step(g+'-'+i);}};
 const study=k=>{for(let i=0;(m().study[k]??0)<l.study&&i<10;i++){refill();step('study-'+k);}assert.equal(m().study[k],l.study);};
 const use=k=>{refill();return h.step('attempt','spatial-'+k);};
 step('awaken');opens('axis',6);opens('facet',6);study('orientation');use('orient');assert.equal(m().proofs.length,2);
 opens('pathway',6);opens('anchor',4);study('anchoring');h.step('attempt','survey-spatial-asteria');refill();step('attune-asteria');assert.equal(m().proofs.length,3);
 opens('facet',12);opens('pathway',12);opens('junction',6);study('fabric');use('weave-asteria');assert.equal(m().proofs.length,4);
 opens('junction',12);opens('boundary',6);study('folding');use('fold-asteria');assert.equal(m().proofs.length,5);
 opens('boundary',12);opens('chamber',1);study('passage');
 assert.equal(h.act('cultivate-dimensional','spatial-passage-asteria').status,'rejected');
 h.step('move','road-asteria-valedorn');h.step('attempt','survey-spatial-valedorn');
 if(m().strain>=12)step('stabilize-valedorn');while(m().sru<16)step('recover-valedorn');step('attune-valedorn');
 const before=h.state.time,passage=step('passage-valedorn');
 assert.equal(passage.dimensional.destination,'asteria-capital');assert.equal(h.state.actors.a.location,'asteria-capital');assert.equal(h.state.time-before,30);assert.equal(m().proofs.length,6);
 opens('pathway',24);opens('junction',24);opens('boundary',24);study('boundary');refill();step('boundary-asteria');
 assert.equal(m().proofs.length,7);assert.equal(m().boundary.anchor,'continental-spatial-anchor-asteria');step('release-boundary-asteria');step('release-asteria');
 // The field survey and attunement are a separate real journey.
 while(h.state.actors.a.mana<90)h.step('rest','mana-rest-asteria-capital');
 h.step('move','road-wild-asteria');h.step('attempt','wild-asteria-field-survey');
 const field=k=>h.step('cultivate-dimensional','wild-asteria-field-'+k);
 if(m().strain>0)field('spatial-stabilize');while(m().sru<30)field('spatial-recover');field('attune');
 const missing=h.state.targets['wild-asteria-strike-a'].context.requiresKnowledge.filter(k=>!h.state.actors.a.knowledge.includes(k));
 h.learn(missing);
 const option=k=>view(h.state,'a','player').combatOptions.find(x=>x.targetId==='wild-asteria-native-'+k);
 const weave=option('weave'),fold=option('fold'),amplified=option('fold-amplified');
 assert.ok(weave.ready&&fold.ready&&amplified.ready);
 const sru=o=>o.expenditure.find(x=>x.resource==='SRU').amount;
 assert.ok(fold.delivery.amount>weave.delivery.amount);assert.ok(amplified.delivery.amount>fold.delivery.amount);
 assert.equal(sru(amplified),2*sru(fold));assert.ok(sru(fold)>sru(weave));
 ctx.diagnostic('Native comparison '+JSON.stringify([weave,fold,amplified].map(x=>({targetId:x.targetId,delivery:x.delivery,expenditure:x.expenditure,seconds:x.seconds,funding:x.funding}))));
 const reserve=m().sru,hit=h.step('attempt','wild-asteria-native-fold-amplified');
 assert.ok(hit.combat.damage>0);assert.equal(m().sru,reserve-sru(amplified));
 assert.equal(h.act('attempt','wild-asteria-native-weave').status,'rejected');
});

test('Genesis world progression offers genuine restoration, adaptation, bilateral research and an empty owned growth site',()=>{
 const s=fresh('transmutation','elaris'),h=harness(s),a='power-grovekeepers-worker',site='genesis-player-plot';
 validate(s);assert.deepEqual(s.transmutation[a].proofs,[]);assert.equal(s.transmutation[a].bond,undefined);
 assert.ok(s.actors[a].agency.goals.some(g=>g.targetId==='genesis-eira-perceive'));
 assert.ok(s.actors[a].agency.goals.some(g=>g.targetId==='genesis-symbiosis-accept'));
 assert.equal(s.genesisSites[site].owner,'a');assert.equal(s.genesisSites[site].growth,undefined);
 assert.deepEqual(s.goods.stocks[site],{});
 for(const k of ['heart','lung','bone','muscle','brain','immune'])assert.equal(s.targets['genesis-restore-'+k].transmutation.organ,k);
 for(const k of ['kinetic','environment','magical']){const t=s.targets['genesis-adaptation-trial-'+k+'-1'];assert.equal(t.physical.onSuccess.damageKind,k);assert.equal(t.physical.onSuccess.fatal,undefined);assert.equal(t.physical.onSuccess.injury,undefined);}
 assert.equal(h.act('cultivate-transmutation','genesis-restore-heart').status,'rejected');
 assert.equal(h.act('cultivate-transmutation','genesis-symbiosis-offer').status,'rejected');
 assert.equal(h.act('cultivate-transmutation','genesis-symbiosis-accept').status,'rejected');
 assert.equal(h.act('cultivate-transmutation','genesis-symbiosis-share').status,'rejected');
 assert.equal(h.act('cultivate-transmutation','genesis-form-endurance').status,'rejected');
 assert.equal(h.act('attempt','genesis-metamorphic-proof').status,'rejected');
 assert.equal(h.act('cultivate-transmutation','genesis-plot-grow').status,'rejected');
 h.step('attempt','genesis-survey-plot');
 assert.equal(h.act('cultivate-transmutation','genesis-plot-grow').status,'rejected');
 assert.equal(h.state.transmutation.a.proofs.length,0);
 assert.equal(h.state.transmutation.a.bond,undefined);
 assert.deepEqual(h.state.goods.stocks[site],{});
});

test('Spatial practitioner earns VIII-XIX through actual rift, dominion and material-backed inner-world transactions',ctx=>{
 const s=fresh('dimensional','asteria');
 // Fund only the shared mana fixture for this long trajectory. No native
 // attainment, lattice structure, knowledge, anchor or SRU is pre-seeded.
 // Restore ordinary shared mana through the actual settlement rest action.
 const h=harness(s),m=()=>h.state.dimensional.a,l=s.dimensionalLaws['foundation-dimensional'],step=k=>{while(h.state.actors.a.mana<20)h.step('rest','mana-rest-'+h.state.actors.a.location);return h.step('cultivate-dimensional','spatial-'+k);};
 const refill=(n=16)=>{if(m().strain>=12)step('stabilize-deep');for(let i=0;m().sru<n&&i<20;i++)step('recover-deep');assert.ok(m().sru>=n);};
 const opens=(g,n)=>{for(let i=1;i<=n;i++)if(!m().open.includes(g+'-'+i)){refill();step(g+'-'+i);}};
 const study=k=>{for(let i=0;(m().study[k]??0)<l.study&&i<10;i++){refill();step('study-'+k);}assert.equal(m().study[k],l.study);};
 const use=k=>{refill();return h.step('attempt','spatial-'+k);};
 step('awaken');opens('axis',6);opens('facet',6);study('orientation');use('orient');assert.equal(m().proofs.length,2);
 opens('pathway',6);opens('anchor',4);study('anchoring');h.step('attempt','survey-spatial-asteria');refill();step('attune-asteria');assert.equal(m().proofs.length,3);
 opens('facet',12);opens('pathway',12);opens('junction',6);study('fabric');use('weave-asteria');assert.equal(m().proofs.length,4);
 opens('junction',12);opens('boundary',6);study('folding');use('fold-asteria');assert.equal(m().proofs.length,5);
 opens('boundary',12);opens('chamber',1);study('passage');
 assert.equal(h.act('cultivate-dimensional','spatial-passage-asteria').status,'rejected');
 h.step('move','road-asteria-valedorn');h.step('attempt','survey-spatial-valedorn');
 if(m().strain>=12)step('stabilize-valedorn');while(m().sru<16)step('recover-valedorn');step('attune-valedorn');
 const before=h.state.time,passage=step('passage-valedorn');
 assert.equal(passage.dimensional.destination,'asteria-capital');assert.equal(h.state.actors.a.location,'asteria-capital');assert.equal(h.state.time-before,30);assert.equal(m().proofs.length,6);
 opens('pathway',24);opens('junction',24);opens('boundary',24);study('boundary');refill();step('boundary-asteria');
 assert.equal(m().proofs.length,7);
 const pocket='spatial-player-pocket',ore='glassreach-resonant-quartz',vein='glassreach-quartz-vein',far='glassreach-basin';
 assert.deepEqual(h.state.goods.stocks[pocket],{});assert.equal(m().pocket,undefined);
 assert.equal(h.act('cultivate-dimensional','spatial-form-pocket').status,'rejected');
 step('release-boundary-asteria');
 opens('pathway',30);opens('junction',30);opens('boundary',30);opens('chamber',2);study('containment');refill(26);step('boundary-asteria');step('form-pocket');assert.equal(m().proofs.length,8);
 assert.deepEqual(h.state.goods.stocks[pocket],{});
 opens('pathway',36);opens('anchor',8);opens('junction',36);study('navigation');
 assert.equal(h.act('cultivate-dimensional','spatial-navigate-dravaryn').status,'rejected');
 h.step('move','road-asteria-valedorn');h.step('move','road-valedorn-dravaryn');h.step('attempt','survey-spatial-dravaryn');
 const recoverAt=suffix=>{while(h.state.actors.a.mana<30)h.step('rest','mana-rest-'+h.state.actors.a.location);if(m().strain>0||m().integrity<l.integrity)step('stabilize-'+suffix);while(m().sru<30)step('recover-'+suffix);};
 recoverAt('dravaryn');step('attune-dravaryn');recoverAt('dravaryn');step('navigate-asteria');assert.equal(m().proofs.length,9);assert.equal(h.state.actors.a.location,'asteria-capital');
 opens('pathway',48);opens('junction',48);opens('boundary',48);opens('chamber',3);study('rift');refill(26);
 assert.equal(h.act('cultivate-dimensional','spatial-cross-glassreach').status,'rejected');
 h.step('attempt','spatial-survey-glassreach');refill(26);const cross=step('cross-glassreach');assert.equal(cross.dimensional.destination,far);assert.equal(m().proofs.length,10);
 assert.equal(h.state.actors.a.location,far);assert.ok(m().riftHistory.includes('glassreach-rift-outward'));assert.equal(m().anchors.includes('glassreach-lattice'),false);
 assert.equal(h.act('cultivate-dimensional','spatial-return-glassreach').status,'rejected');
 h.step('attempt','spatial-survey-glassreach-return');recoverAt('glassreach');step('attune-glassreach');
 const stock=h.state.goods.stocks[vein][ore];h.step('gather','gather-glassreach-quartz');assert.equal(h.state.goods.stocks[vein][ore],stock-2);assert.equal(h.state.goods.stocks.a[ore],2);
 recoverAt('glassreach');step('store-quartz-glassreach');assert.equal(h.state.goods.stocks.a[ore],undefined);assert.equal(h.state.goods.stocks[pocket][ore],2);
 recoverAt('glassreach');step('return-glassreach');assert.equal(h.state.actors.a.location,'asteria-capital');assert.ok(m().riftHistory.includes('glassreach-rift-return'));
 refill();step('retrieve-quartz-asteria');assert.equal(h.state.goods.stocks.a[ore],2);assert.deepEqual(h.state.goods.stocks[pocket],{});assert.equal(h.state.goods.items[ore].material.origin,far);assert.equal(h.state.goods.stocks[vein][ore]+h.state.goods.stocks.a[ore],stock);
 assert.equal(m().proofs.length,10);validate(h.state);
 // XI: earn the anatomy at home, then prove actual protection on site.
 const home='continental-spatial-anchor-asteria',farAnchor='glassreach-lattice';
 const rapid=(suffix,need=64)=>{while(h.state.actors.a.mana<20)h.step('rest','mana-rest-'+h.state.actors.a.location);if(m().strain||m().integrity<l.integrity)step('stabilize-rapid-'+suffix);for(let i=0;m().sru<need&&i<20;i++)step('recover-rapid-'+suffix);assert.ok(m().sru>=need);};
 opens('junction',60);opens('boundary',60);opens('chamber',4);study('sanctuary');
 assert.equal(h.act('cultivate-dimensional','spatial-establish-sanctuary-asteria').status,'rejected');
 rapid('asteria');step('cross-glassreach');rapid('glassreach');
 while(h.state.actors.a.mana<80)h.step('rest','mana-rest-'+far);
 step('boundary-glassreach');step('establish-sanctuary-glassreach');assert.equal(m().proofs.length,11);
 const prepaid=m().sanctuary.remaining,energy=m().sru,trial=h.step('attempt','spatial-sanctuary-trial');
 assert.equal(trial.health.dimensionalWard.sanctuary,'sanctuary');assert.equal(m().sanctuary.remaining,prepaid-1);assert.equal(m().sru,energy);
 step('release-sanctuary-glassreach');step('release-boundary-glassreach');rapid('glassreach');step('return-glassreach');
 // XII: train the lattice, traverse the actual witnessed corridor from both endpoints.
 opens('anchor',16);opens('junction',72);study('realmwalking');rapid('asteria');
 step('realmwalk-asteria');assert.equal(m().proofs.length,12);assert.equal(h.state.actors.a.location,far);
 rapid('glassreach');step('realmwalk-glassreach');assert.equal(h.state.actors.a.location,'asteria-capital');
 // XIII and XIV: live authority, independently mapped second anchor,
 // real application and matched sanctuary; no grant of a dominion.
 opens('junction',96);opens('boundary',72);opens('chamber',5);study('authority');rapid('asteria');step('assert-spatial-authority-asteria');
 assert.equal(m().proofs.length,13);assert.equal(m().authority.used,false);
 opens('anchor',24);opens('junction',108);opens('boundary',84);opens('chamber',6);study('dominion');
 h.step('attempt','spatial-survey-court-lattice');rapid('asteria');step('attune-court');
 if(m().boundary)step('release-boundary-asteria');
 step('release-spatial-authority-asteria');rapid('asteria',100);
 while(h.state.actors.a.mana<80)h.step('rest','mana-rest-asteria-capital');
 step('assert-spatial-authority-asteria');step('boundary-rapid-asteria');step('establish-sanctuary-asteria');
 assert.equal(h.act('cultivate-dimensional','spatial-establish-dominion').status,'rejected');
 const channel=h.step('attempt','spatial-authority-weave-asteria');assert.equal(m().authority.used,true);assert.equal(m().authorityUsed,home);
 step('stabilize-rapid-asteria');step('establish-dominion');assert.equal(m().proofs.length,14);
 assert.equal(m().sanctuary.mode,'dominion');assert.equal(m().sanctuary.other,'asteria-court-lattice');
 const ward=h.step('attempt','spatial-dominion-trial');assert.equal(ward.health.dimensionalWard.sanctuary,'dominion');assert.equal(m().sanctuary.remaining,5);
 assert.equal(h.state.goods.stocks.a[ore],2);assert.equal(m().anchors.includes(farAnchor),true);
 ctx.diagnostic('Native Dimensional XIV '+JSON.stringify({sanctuary:trial.health,authority:channel.dimensional,dominion:ward.health,proofs:m().proofs,quartz:h.state.goods.stocks.a[ore]}));
 validate(h.state);
 // XV: material must come from the actual finite deposit; no fixture ore.
 const entry='spatial-player-inner-world',region='spatial-player-genesis-region';
 assert.equal(h.state.world.entities[entry],undefined);assert.equal(h.state.world.entities[region],undefined);
 assert.equal(h.act('cultivate-dimensional','spatial-enter-inner-world').status,'rejected');
 opens('junction',120);opens('boundary',90);opens('chamber',7);study('inner-world');
 rapid('asteria');step('realmwalk-asteria');
 while((h.state.goods.stocks.a[ore]??0)<20)h.step('gather','gather-glassreach-quartz');
 rapid('glassreach');step('realmwalk-glassreach');
 assert.equal(h.state.goods.stocks.a[ore],20);assert.equal(h.state.goods.stocks[vein][ore],4);
 if(m().sanctuary)step('release-sanctuary-asteria');
 if(m().authority)step('release-spatial-authority-asteria');
 if(m().boundary)step('release-boundary-asteria');
 rapid('asteria',150);while(h.state.actors.a.mana<80)h.step('rest','mana-rest-asteria-capital');
 step('assert-spatial-authority-asteria');step('boundary-rapid-asteria');step('establish-sanctuary-asteria');
 h.step('attempt','spatial-authority-weave-renewal');step('stabilize-rapid-asteria');step('establish-dominion');step('stabilize-rapid-asteria');
 const formation=step('form-inner-world');assert.equal(m().proofs.length,15);assert.equal(h.state.world.entities[entry].kind,'inner-world');assert.equal(h.state.world.entities[region],undefined);
 assert.equal(h.state.goods.stocks.a[ore],20-formation.dimensional.substrateConsumed);
 // XVI: private entry and prepaid internal ward, with no free realm access.
 opens('junction',144);opens('boundary',96);study('world-boundary');rapid('asteria');
 step('enter-inner-world');assert.equal(h.state.actors.a.location,entry);rapid('inner');
 step('raise-world-boundary');assert.equal(m().proofs.length,16);
 const wardEnergy=m().sru,internal=h.step('attempt','spatial-inner-boundary-trial');
 assert.equal(internal.health.dimensionalWard.worldBoundary,true);assert.equal(m().inner.boundary.remaining,3);assert.equal(m().sru,wardEnergy);
 step('leave-inner-world');assert.equal(h.state.actors.a.location,'asteria-capital');
 // XVII: an actual witnessed rift corridor from the private world, then return.
 opens('anchor',48);opens('junction',168);opens('chamber',8);study('worldweaving');
 rapid('asteria');step('enter-inner-world');rapid('inner',100);
 while(h.state.actors.a.mana<80)h.step('rest','mana-rest-'+entry);
 if(m().inner.boundary.until<=h.state.time)step('raise-world-boundary');
 step('weave-world-corridor');assert.equal(m().proofs.length,16);assert.equal(m().inner.corridor.used,false);
 rapid('inner');step('cross-world-corridor-out');assert.equal(m().proofs.length,17);assert.equal(h.state.actors.a.location,far);
 rapid('glassreach');step('cross-world-corridor-back');assert.equal(h.state.actors.a.location,entry);step('leave-inner-world');
 // XVIII: actual finite substrate investment creates a separate inner region.
 opens('junction',192);opens('boundary',108);opens('chamber',9);study('genesis');
 rapid('asteria');step('enter-inner-world');rapid('inner',100);
 while(h.state.actors.a.mana<80)h.step('rest','mana-rest-'+entry);
 if(m().inner.boundary.until<=h.state.time)step('raise-world-boundary');
 step('stabilize-rapid-inner');const genesis=step('genesis-space');assert.equal(m().proofs.length,18);
 assert.equal(h.state.world.entities[region].kind,'inner-region');assert.equal(m().inner.visited,undefined);
 assert.equal((h.state.goods.stocks.a[ore]??0)+formation.dimensional.substrateConsumed+genesis.dimensional.substrateConsumed,20);
 step('leave-inner-world');
 // XIX: all 473 conventional positions and actual inner-region visit.
 opens('anchor',72);opens('junction',216);opens('authority',1);study('primordial');
 assert.equal(m().open.length,473);rapid('asteria');step('enter-inner-world');rapid('inner',100);
 while(h.state.actors.a.mana<80)h.step('rest','mana-rest-'+entry);
 if(m().inner.boundary.until<=h.state.time)step('raise-world-boundary');
 step('enter-genesis');assert.equal(h.state.actors.a.location,region);rapid('genesis-region',64);
 const unify=step('unify-space');assert.equal(m().proofs.length,19);assert.equal(m().inner.primordial,true);
 step('leave-genesis');step('leave-inner-world');assert.equal(h.state.actors.a.location,'asteria-capital');
 ctx.diagnostic('Native Dimensional XIX '+JSON.stringify({formation:formation.dimensional,internal:internal.health,genesis:genesis.dimensional,unification:unify.dimensional,positions:m().open.length,remainingQuartz:h.state.goods.stocks.a[ore]??0,vein:h.state.goods.stocks[vein][ore]}));
 validate(h.state);
});

// The high-attribute trajectory fixture funds ordinary purchases only.
// All anatomy, injury, native charge and advancement are resolved actions.
test('Genesis practitioner earns I-XVII through actual healing, bilateral symbiosis and conservation-world formation',ctx=>{
 const s=fresh('transmutation','elaris');s.economy.balances.a=700;
 const h=harness(s),m=()=>h.state.transmutation.a,l=s.transmutationLaws['foundation-transmutation'],food=l.nutrient,substrate=l.substrate;
 const step=k=>{while(h.state.actors.a.mana<50)h.step('rest','mana-rest-'+h.state.actors.a.location);return h.step('cultivate-transmutation','genesis-'+k);};
 const supply=(item,n)=>{while((h.state.goods.stocks.a[item]??0)<n)h.step('buy',item===food?'buy-'+food:'buy-genesis-substrate-bulk');};
 const reserveLoc=()=>h.state.actors.a.location==='genesis-conservation-grove',nourish=()=>{if(!reserveLoc())supply(food,4);step(reserveLoc()?'conservation-nourish':'nourish');},regulate=()=>step(reserveLoc()?'conservation-regulate':'regulate-deep'),charge=()=>step(reserveLoc()?'conservation-charge':'charge-deep');
 const refill=(g=12,met=8)=>{const regulateIfNeeded=()=>{for(let i=0;m().strain>=12&&i<20;i++){if(m().metabolic<4)nourish();regulate();}assert.ok(m().strain<12);};
  regulateIfNeeded();for(let i=0;m().gcu<g&&i<50;i++){if(m().metabolic<4)nourish();charge();regulateIfNeeded();}assert.ok(m().gcu>=g);
  for(let i=0;m().metabolic<met&&i<50;i++)nourish();assert.ok(m().metabolic>=met);
 };
 const open=k=>{if(!m().open.includes(k)){refill();step(k);}};
 const deepen=(axis,n)=>{open(axis+'-axis');for(let j=1;j<=4;j++)open(axis+'-channel-'+j);for(let j=1;j<=Math.min(n,12);j++)open(axis+'-node-'+j);for(let j=1;j<=n;j++)open(axis+'-locus-'+j);};
 const study=k=>{refill();step('study-'+k);assert.equal(m().study[k],l.study);};
 h.step('attempt','genesis-perceive');for(const a of ['cellular','metabolic']){open(a+'-axis');open(a+'-channel-1');open(a+'-channel-2');}
 study('vital');refill();step('attune');
 for(let j=1;j<=4;j++){open('cellular-channel-'+j);open('cellular-node-'+j);}study('cellular');refill();h.step('attempt','genesis-cellular-proof');
 deepen('regenerative',4);study('tissue');supply(substrate,5);refill();
 assert.equal(h.act('cultivate-transmutation','genesis-reconstruct').status,'rejected');
 const exposure=h.step('attempt','genesis-spore-sampling'),injury=h.state.actors.a.living.health.injuries.find(x=>x.site==='lung');assert.ok(injury);assert.ok(exposure.health.hpDelta<0);
 step('reconstruct');assert.equal(m().proofs.length,4);assert.ok(h.state.actors.a.living.health.injuries.some(x=>x.id===injury.id));
 deepen('circulatory',4);deepen('respiratory',4);study('organ');refill(12);const restoration=step('restore-lung');
 assert.equal(restoration.transmutation.restoredInjury,injury.id);assert.equal(m().proofs.length,5);
 deepen('circulatory',8);deepen('respiratory',8);study('modification');supply(substrate,8);refill(16);step('modify-heart');refill(16);step('modify-lung');
 deepen('cellular',12);deepen('metabolic',12);study('integration');supply(substrate,5);refill(20);step('integrate-endurance');assert.equal(m().proofs.length,7);
 deepen('regenerative',12);deepen('immune',12);study('adaptation');refill(20,12);
 step('adapt-environment');const hazard=h.step('attempt','genesis-adaptation-trial-environment-1');
 assert.equal(m().proofs.length,8);assert.equal(m().adaptationProof,'environment');
 deepen('endocrine',16);deepen('integrative',16);study('refinement');supply(substrate,8);refill(28,12);
 step('refine-endurance');assert.equal(m().proofs.length,9);assert.equal(m().refinement,'endurance');
 ctx.diagnostic('Genesis actual restoration and adaptation '+JSON.stringify({restoration:restoration.transmutation,adaptation:hazard.health,proofs:m().proofs}));
 // X-XIII: acquired heredity, genuinely independent NPC consent and a living site.
 deepen('hereditary',20);deepen('endocrine',20);study('heredity');supply(substrate,10);refill(32,12);step('imprint-endurance');assert.equal(m().proofs.length,10);
 deepen('immune',24);deepen('integrative',24);study('symbiosis');
 const partner='power-grovekeepers-worker';
 const partnerTurn=()=>{while(h.state.time<h.state.actors[partner].agency.routine.nextAt){h.step('move','road-elaris-asteria');h.step('move','road-asteria-elaris');}return h.npc(partner);};
 for(let i=0;h.state.transmutation[partner].proofs.length<1&&i<12;i++)partnerTurn();
 assert.equal(h.state.transmutation[partner].proofs.length,1);
 assert.equal(h.act('cultivate-transmutation','genesis-symbiosis-share').status,'rejected');
 step('symbiosis-offer');assert.equal(m().bond.status,'offered');assert.equal(h.state.transmutation[partner].bond,undefined);
 let accepted;for(let i=0;m().bond?.status!=='active'&&i<12;i++){const result=partnerTurn();if(result.npcAction?.targetId==='genesis-symbiosis-accept')accepted=result;}
 assert.equal(accepted?.success,true);assert.equal(m().bond.status,'active');assert.equal(h.state.transmutation[partner].bond.other,'a');
 refill();const oldPartner=h.state.transmutation[partner].gcu;step('symbiosis-share');assert.equal(m().proofs.length,11);assert.equal(h.state.transmutation[partner].gcu-oldPartner,4);
 step('symbiosis-withdraw');assert.equal(m().bond,undefined);assert.equal(h.state.transmutation[partner].bond,undefined);
 deepen('cellular',28);deepen('regenerative',28);study('metamorphosis');refill(32,12);step('form-endurance');h.step('attempt','genesis-metamorphic-proof');assert.equal(m().proofs.length,12);
 const complete=a=>{deepen(a,32);open(a+'-integration');};
 for(const a of ['hereditary','integrative'])deepen(a,32);for(const a of ['cellular','regenerative'])complete(a);
 study('architecture');supply(substrate,16);refill(40,12);h.step('attempt','genesis-survey-plot');step('plot-grow');assert.equal(m().proofs.length,13);
 const plot='genesis-player-plot',beforeFruit=h.state.goods.stocks.a[food]??0;
 assert.equal(h.state.goods.stocks[plot][food],6);step('plot-harvest');assert.equal(h.state.goods.stocks[plot][food],2);assert.equal(h.state.goods.stocks.a[food],beforeFruit+4);
 refill(14,8);step('plot-cultivate');assert.equal(h.state.goods.stocks[plot][food],8);
 // XIV-XVII: train in Elaris, physically visit the surveyed scopes, and
 // operate only on the actual local non-sapient conservation populations.
 const realm='genesis-conservation-realm',world='genesis-conservation-world',region='genesis-conservation-region',other='genesis-conservation-region-two',seed='species-genesis-silver-reed',variant='species-genesis-crystal-reed',moss='species-genesis-star-moss';
 const outward=()=>h.step('move','road-genesis-conservation'),back=()=>h.step('move','road-genesis-conservation-return');
 const provision=(units,g,met)=>{supply(substrate,units);supply(food,16);refill(g,met);};
 for(const a of ['hereditary','immune','endocrine'])complete(a);study('species');provision(16,48,16);
 h.step('attempt','genesis-survey-conservation');outward();h.step('attempt','genesis-survey-conservation-scopes');const before=h.state.goods.stocks.a[substrate];
 const reconstructed=step('reconstruct-reed');assert.equal(m().proofs.length,14);assert.equal(h.state.biospheres[region].populations[seed],undefined);assert.equal(h.state.biospheres[region].populations[variant],60);assert.equal(h.state.biospheres[other].populations[seed],30);assert.equal((h.state.goods.stocks.a[substrate]??0)+reconstructed.transmutation.consumed.amount,before);back();
 for(const a of ['neural','metabolic','circulatory'])complete(a);study('dominion');refill(40,12);outward();step('claim-conservation-region');assert.equal(m().proofs.length,15);assert.equal(h.state.lifeDominions[region].owner,'a');back();
 for(const a of ['skeletal','muscular','respiratory','integrative'])complete(a);study('genesis');provision(24,120,32);outward();step('claim-conservation-world');refill(60,12);const created=step('form-conservation-biosphere');assert.equal(m().proofs.length,16);assert.equal(h.state.biospheres[region].populations[variant],60);assert.equal(h.state.biospheres[region].populations[moss],180);assert.equal(h.state.biospheres[other].populations[seed],30);back();
 open('sanctuary-seed');study('primordial');assert.equal(m().open.length,602);provision(32,72,18);outward();const unified=step('unify-conservation-realm');assert.equal(m().proofs.length,17);assert.equal(h.state.lifeDominions[realm].owner,'a');assert.equal(h.state.biospheres[other].populations[seed],30);assert.equal(h.state.biospheres[other].populations[moss],150);
 ctx.diagnostic('Genesis native apex '+JSON.stringify({accepted:accepted.npcAction,reconstructed:reconstructed.transmutation,created:created.transmutation,unified:unified.transmutation,positions:m().open.length}));
 back();validate(h.state);
});
test('Genesis apex world exposes all conventional positions and scoped conservation opportunities without granting claims',()=>{
 const s=fresh('transmutation','elaris'),h=harness(s),l=s.transmutationLaws['foundation-transmutation'];
 for(const k of Object.keys(l.positions).filter(k=>k!=='genesis-core'))assert.equal(s.targets['genesis-'+k].transmutation.subject,k);
 assert.equal(Object.keys(l.positions).length,602);
 const realm='genesis-conservation-realm',region='genesis-conservation-region',other='genesis-conservation-region-two';
 assert.equal(Object.values(s.worldScopes).filter(x=>x.parent===realm&&x.kind==='world').length,2);
 assert.deepEqual(s.biospheres[region].populations,{'species-genesis-silver-reed':60});assert.deepEqual(s.biospheres[other].populations,{'species-genesis-silver-reed':30});
 assert.equal(h.act('move','road-genesis-conservation').status,'rejected');
 h.step('attempt','genesis-survey-conservation');h.step('move','road-genesis-conservation');h.step('attempt','genesis-survey-conservation-scopes');
 for(const k of ['reconstruct-reed','claim-conservation-region','claim-conservation-world','form-conservation-biosphere','unify-conservation-realm'])assert.equal(h.act('cultivate-transmutation','genesis-'+k).status,'rejected');
 assert.equal(h.state.lifeDominions?.[realm],undefined);assert.equal(h.state.transmutation.a.proofs.length,0);
 h.step('move','road-genesis-conservation-isle');assert.equal(h.state.actors.a.location,'genesis-conservation-isle');h.step('move','road-genesis-conservation-isle-return');h.step('move','road-genesis-conservation-return');validate(h.state);
});

test('Covenant annex, complete Nexus and twin network are registered without granting spirit consent or proof',()=>{
 const s=fresh('covenant','elaris'),h=harness(s),l=s.covenantLaws['foundation-covenant'],second='mist-echo',n='rootwater-twin-accord';
 assert.equal(Object.keys(l.positions).length,538);
 for(const k of Object.keys(l.positions).filter(k=>k!=='core')){
  assert.equal(s.targets['root-'+k].covenant.subject,k);
  assert.equal(s.targets['annex-root-'+k].covenant.subject,k);
 }
 assert.deepEqual(s.covenant[second].proofs,[]);assert.equal(s.covenantPacts['mist-player-pact'].state,undefined);assert.equal(s.covenantNetworks[n].state,undefined);
 assert.equal(h.act('move','road-root-annex').status,'rejected');h.step('attempt','root-survey-annex');h.step('move','road-root-annex');
 assert.equal(h.act('cultivate-covenant','mist-accept-attunement').status,'rejected');
 assert.equal(h.act('cultivate-covenant','root-network-form').status,'rejected');
 assert.equal(h.act('attempt','root-network-use').status,'rejected');
 h.step('move','road-root-annex-return');validate(h.state);
});
test('Covenant practitioner earns I-VII through independently resolved communion, reciprocity and renewal',ctx=>{
 const h=harness(fresh('covenant','elaris')),m=()=>h.state.covenant.a,l=h.state.covenantLaws['foundation-covenant'],spirit='root-echo',pact=()=>h.state.covenantPacts['root-player-pact'].state;
 const step=k=>{if(h.state.actors.a.mana<20)h.step('rest','mana-rest-elaris-capital');return h.step('cultivate-covenant','root-'+k);};
 const refill=(need=12)=>{if(m().strain>=10)step('regulate-deep');for(let i=0;m().cru<need&&i<20;i++){step('resonate-deep');if(m().strain>=10)step('regulate-deep');}assert.ok(m().cru>=need);};
 const open=(group,n)=>{for(let i=1;i<=n;i++)if(!m().open.includes(group+'-'+i)){refill();step(group+'-'+i);}};
 const study=k=>{refill();step(k);};
 h.step('attempt','root-survey-annex');
 const spiritTurn=()=>{while(h.state.time<h.state.actors[spirit].agency.routine.nextAt){h.step('move','road-root-annex');h.step('move','road-root-annex-return');}return h.npc(spirit);};
 const until=(predicate)=>{for(let i=0;!predicate()&&i<24;i++)spiritTurn();assert.ok(predicate());};
 step('perceive');open('facet',12);study('communication');refill();
 until(()=>h.state.spiritMessages?.a?.spirit===spirit);step('receive-song');assert.equal(m().proofs.length,2);
 open('axis',8);open('channel',36);study('resonance-study');refill();step('attune');assert.equal(m().proofs.length,3);
 open('node',36);open('chamber',1);study('study-reciprocity');refill(16);
 // Terms are disclosed in actual social interaction, not injected.
 h.step('request-knowledge','root-player-read-terms');
 step('player-offer');assert.equal(pact().status,'offered');
 until(()=>pact().status==='accepted');
 while(h.state.actors.a.mana<90)h.step('rest','mana-rest-elaris-capital');
 refill(16);step('player-seal');assert.equal(m().proofs.length,4);
 open('link',24);open('chamber',3);study('study-harmony');
 refill(20);until(()=>pact().paid.spirit===1);step('player-contribute');assert.equal(pact().status,'fulfilled');
 const harmony=h.step('attempt','root-player-harmony-counter');assert.equal(m().proofs.length,5);study('study-specificity');
 step('player-amend');until(()=>pact().amendment?.accepted===true);refill(16);step('player-seal-amend');assert.equal(m().proofs.length,6);
 const old=pact().until;step('player-renew');until(()=>pact().renewal?.accepted===true);refill(16);const renewed=step('player-seal-renew');assert.ok(pact().until>old);
 study('study-coordination');refill(16);until(()=>pact().permission?.target==='root-player-cooperative-counter');
 const coordinated=h.step('attempt','root-player-cooperative-counter');assert.equal(m().proofs.length,7);assert.equal(pact().permission,undefined);
 ctx.diagnostic('Native Covenant VII '+JSON.stringify({harmony:harmony.covenant,renewed:renewed.covenant,coordination:coordinated.covenant,proofs:m().proofs}));validate(h.state);
});
