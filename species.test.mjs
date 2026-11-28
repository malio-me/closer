import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mortalBody,racialProfile,racialProtection,racialAdultYears} from './species.mjs';
import {validateLiving,livingView} from './living-actor.mjs';
import {fixture,resolve,validate} from './engine.mjs';
test('all eight mortal profiles own a distinct bounded physiology without personality or talent assignments',()=>{
 for(const race of ['human','elf','dwarf','beastfolk','halfling','orc','goblin','dragonkin']){
  const l=mortalBody('Ari',race),p=racialProfile(race);validateLiving(l);assert.equal(l.health.maxHp,p.baseHP);assert.equal(livingView(l).race.name,p.name);assert.equal(l.development,undefined);assert.equal(l.agency,undefined);assert.equal(racialAdultYears(l),p.adultYears);
 }
 assert.throws(()=>mortalBody('Ari','spirit'),/race/);assert.throws(()=>validateLiving({...mortalBody('Ari','elf'),origin:'divine'}),/racial identity/);
});
test('racial resistance changes actual shared health once and preserves positive damage and other channels',()=>{
 const s=fixture('racial-damage');s.actors.a.living=mortalBody('Ari','dragonkin');s.targets.stone.physical={onSuccess:{damage:20,damageKind:'kinetic'},onFailure:{damage:20,damageKind:'kinetic'}};validate(s);
 const q={requestId:'hit',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'practice',targetId:'stone'},r=resolve(s,q,'player');assert.equal(r.result.status,'committed');assert.equal(r.result.health.hpDelta,-17);assert.equal(r.result.health.racialProtection.absorbed,3);assert.equal(r.state.actors.a.living.health.hp,108);assert.deepEqual(resolve(r.state,q,'player').result,r.result);validate(r.state);
 for(const damageKind of ['magical','spiritual','backlash']){const plan={onSuccess:{damage:20,damageKind}};assert.equal(racialProtection(s.actors.a.living,plan,true).plan,plan);}
 const plan={onSuccess:{damage:1,damageKind:'kinetic'}};assert.equal(racialProtection(s.actors.a.living,plan,true).plan,plan);
});

test('natural traversal uses the same knowledge, injury and route planner requirements as ordinary movement',()=>{
 const s=fixture('racial-route');s.actors.a.living=mortalBody('Ari','goblin');s.targets.passage={location:'yard',progress:0,travel:{to:'cellar',cost:0,seconds:20,knowledge:'passage-map',requires:['walk'],natural:['compact-frame','low-light-vision']}};
 const q={requestId:'passage',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent:'move',targetId:'passage'};
 assert.equal(resolve(s,q,'player').result.reason,'route-unknown');s.actors.a.knowledge.push('passage-map');
 const human=structuredClone(s);human.actors.a.living=mortalBody('Ari','human');assert.equal(resolve(human,q,'player').result.reason,'racial-capability');
 const injured=structuredClone(s);injured.actors.a.living.health.injuries.push({id:'eye-injury',site:'eye',description:'Obstructed vision',blocks:['low-light-vision']});assert.equal(resolve(injured,q,'player').result.reason,'racial-capability');
 const r=resolve(s,q,'player');assert.equal(r.result.status,'committed');assert.equal(r.state.actors.a.location,'cellar');assert.equal(r.state.time,20);validate(r.state);
 const bad=structuredClone(s);bad.targets.passage.travel.natural=['flight'];assert.throws(()=>validate(bad),/travel route/);
});
