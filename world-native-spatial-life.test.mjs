import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
const fresh=(discipline,region)=>createStartingWorld({campaignId:'native-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline}});
function harness(s){s.actors.a.attribute=100;return {get state(){return s;},learn(facts){if(!facts.length)return;const q={requestId:'native-learn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts}};const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;validate(s);},act(intent,targetId){const q={requestId:'native-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;},step(intent,targetId){const r=this.act(intent,targetId);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));return r;}};}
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

test('Spatial practitioner earns VIII-XIV, conserves rift quartz and demonstrates actual sanctuary and dominion',ctx=>{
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
 step('assert-spatial-authority-asteria');step('boundary-rapid-asteria');step('establish-sanctuary-asteria');
 assert.equal(h.act('cultivate-dimensional','spatial-establish-dominion').status,'rejected');
 const channel=h.step('attempt','spatial-authority-weave-asteria');assert.equal(m().authority.used,true);assert.equal(m().authorityUsed,home);
 step('stabilize-rapid-asteria');step('establish-dominion');assert.equal(m().proofs.length,14);
 assert.equal(m().sanctuary.mode,'dominion');assert.equal(m().sanctuary.other,'asteria-court-lattice');
 const ward=h.step('attempt','spatial-dominion-trial');assert.equal(ward.health.dimensionalWard.sanctuary,'dominion');assert.equal(m().sanctuary.remaining,5);
 assert.equal(h.state.goods.stocks.a[ore],2);assert.equal(m().anchors.includes(farAnchor),true);
 ctx.diagnostic('Native Dimensional XIV '+JSON.stringify({sanctuary:trial.health,authority:channel.dimensional,dominion:ward.health,proofs:m().proofs,quartz:h.state.goods.stocks.a[ore]}));
 validate(h.state);
});
