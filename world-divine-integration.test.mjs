import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
import {incomeRate} from './patronage.mjs';
const fresh=creation=>createStartingWorld({campaignId:'divine-integration',playerName:'Mira',region:'valedorn',...(creation?{creation}:{})});
const q=(s,intent,targetId,actorId='a')=>({requestId:'div-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId});
test('normal world activates all existing divine refinement laws without granting new powers or income',()=>{
 const s=fresh(),g=s.divineFirmamentLaws['foundation-godhood'],m=s.mysticismLaws['foundation-mysticism'];
 assert.equal(g.maxRank,16);assert.equal(g.refinementLaw.version,1);assert.ok(g.identity&&g.apex);
 assert.equal(m.maxConsecration,18);assert.equal(m.refinementLaw.version,1);assert.ok(m.identity&&m.infrastructure&&m.transcendent);
 for(const id of ['deity-hearth','deity-stars','deity-tides','thornefield-patron','dravenhart-patron']){
  assert.equal(s.divineFirmaments[id].proofs.length,0);assert.equal(s.divineFirmaments[id].deu,0);
  assert.equal(s.divinities[id].dp,0);assert.equal(s.patronages[id].refinement,true);assert.equal(incomeRate(s,id).total,0);
  assert.equal(s.actors[id].living.development.potential.filter(x=>x.group.startsWith('godhood-')).length,9);
 }
 assert.equal(s.mysticism['power-hearth-worker'].proofs.length,0);assert.equal(s.mysticism['power-hearth-worker'].charge,0);validate(s);
});
test('mortal sacred enrollment starts uninitiated and requires actual independently approved communion',()=>{
 let s=fresh({origin:'commoner',discipline:'mysticism'});
 s.actors.a.attribute=100;
 const act=(intent,targetId,actorId='a')=>{const r=resolve(s,q(s,intent,targetId,actorId),actorId==='a'?'player':'world');if(r.result.status==='committed'){s=r.state;validate(s);}return r.result;};
 const step=(target)=>{const r=act('cultivate-mysticism',target);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));};
 const initial=view(s,'a','player').mysticism;assert.equal(initial.consecration.number,0);assert.equal(initial.charge.capacity,0);assert.equal(initial.aptitudes,undefined);
 assert.equal(act('cultivate-mysticism','hearth-commune').status,'rejected');
 const reveal={requestId:'div-site-fact',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-sacred-site-hearth']}};
 const r=resolve(s,reveal,'gm');assert.equal(r.result.status,'committed');s=r.state;
 step('hearth-assess-sacred');assert.equal(Object.keys(view(s,'a','player').mysticism.aptitudes).length,6);
 step('hearth-petition-communion');assert.equal(s.mysticismRequests.a.status,'pending');assert.equal(act('cultivate-mysticism','hearth-commune').status,'rejected');
 // Isolate the already registered answer goal to test its real NPC transaction.
 // The fixture does not change the request, grant consent, or issue a deity action directly.
 const deity='deity-hearth';s.actors[deity].agency.goals=s.actors[deity].agency.goals.filter(x=>x.id==='answer-player');s.actors[deity].agency.routine.nextAt=0;
 const answer=act('npc-turn',deity,deity);assert.equal(answer.status,'committed',JSON.stringify(answer));assert.equal(answer.npcAction.targetId,'hearth-answer-player');assert.equal(s.mysticismRequests.a.status,'approved');
 step('hearth-commune');assert.equal(s.mysticism.a.proofs.length,1);assert.equal(s.mysticism.a.patron,deity);assert.equal(s.mysticismRequests.a.status,'spent');
 step('hearth-consecrate');assert.equal(s.mysticism.a.proofs.length,2);assert.equal(s.mysticism.a.charge,0);
 const mana=s.actors.a.mana;step('hearth-prepare-rite');assert.ok(s.mysticism.a.charge>0);assert.equal(s.actors.a.mana,mana-2);
 assert.equal(act('cultivate-mysticism','hearth-benediction').status,'rejected');
 for(let i=0;i<4&&s.mysticism.a.charge<4;i++)step('hearth-prepare-rite');
 step('hearth-petition-benediction');assert.equal(s.mysticismRequests.a.status,'pending');
 const second=act('npc-turn',deity,deity);assert.equal(second.status,'committed',JSON.stringify(second));assert.equal(s.mysticismRequests.a.status,'approved');
 const charge=s.mysticism.a.charge,request=q(s,'cultivate-mysticism','hearth-benediction');
 const blessing=resolve(s,request,'player');assert.equal(blessing.result.success,true,JSON.stringify(blessing.result));s=blessing.state;validate(s);
 assert.equal(s.mysticism.a.proofs.length,3);assert.equal(s.mysticism.a.charge,charge-4);assert.equal(s.mysticismBlessings.a.status,'ready');assert.deepEqual(resolve(s,request,'player').result,blessing.result);
});
