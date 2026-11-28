import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mortalBody,naturalCapabilities} from './species.mjs';
import {validateLiving} from './living-actor.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {evolvedAttack} from './biological-evolution.mjs';
test('racial subtypes are specific anatomy, not universal racial gifts',()=>{
 assert.deepEqual(naturalCapabilities(mortalBody('Rill','beastfolk','river-beastfolk')),['swim-current']);assert.deepEqual(naturalCapabilities(mortalBody('Rill','beastfolk','cliff-beastfolk')),['climb-rock']);assert.deepEqual(naturalCapabilities(mortalBody('Rill','beastfolk')),[]);assert.throws(()=>mortalBody('Rill','elf','cliff-beastfolk'),/subtype/);assert.throws(()=>validateLiving({...mortalBody('Rill','elf'),subtype:'cave-dragonkin'}),/subtype/);
});
test('independent drake earns a distinct biological morph through real proof and resource spending without duplicating its ecological population',()=>{
 let s=createStartingWorld({campaignId:'evolution-test',playerName:'Mira'}),a='wildlife-asteria',scope='wild-asteria',species='species-glasswing';
 const count=s.biospheres[scope].populations[species],before=s.actors[a].living.health.maxHp,mana=s.actors[a].mana;
 function turn(targetId,intent){s.actors[a].agency.goals=[{id:'test',intent,targetId,motive:'growth',priority:100,repeat:false,done:false}];s.actors[a].agency.routine.nextAt=s.time;const q={requestId:'evo-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:a,intent:'npc-turn',targetId:a};const r=resolve(s,q,'world');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'world').result,r.result);}return r.result;}
 assert.equal(turn(scope+'-evolve','attempt').status,'rejected');assert.equal(turn(scope+'-biology-wing-load','demonstrate').success,true);assert.equal(turn(scope+'-biology-scale-resonance','demonstrate').success,true);const r=turn(scope+'-evolve','attempt');assert.equal(r.evolution.form,'prismatic-glasswing');assert.equal(s.actors[a].living.health.maxHp,before+24);assert.equal(s.actors[a].mana,mana-18);assert.equal(s.biospheres[scope].populations[species],count);assert.equal(s.actors[a].wildlife.species,species);assert.equal(evolvedAttack(s,a,s.targets[scope+'-retaliate-a']),5);assert.equal(view(s,a,'world').biologicalForm.name,'Prismatic Glasswing');assert.equal(turn(scope+'-evolve','attempt').status,'rejected');
 const broken=structuredClone(s);delete broken.history[broken.biologicalForms[a].receipt];assert.throws(()=>validate(broken),/evolution receipt/);
});
