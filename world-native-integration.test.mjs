import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view} from './engine.mjs';
const fresh=(discipline,region='asteria')=>createStartingWorld({campaignId:'native-world-'+discipline,playerName:'Mira',region,creation:{origin:'commoner',discipline}});
function harness(s){s.actors.a.attribute=100;return {get state(){return s;},learn(facts){const q={requestId:'native-learn-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts}};const r=resolve(s,q,'gm');assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;},act(intent,targetId){const q={requestId:'native-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId};const r=resolve(s,q,'player');if(r.result.status==='committed'){s=r.state;validate(s);assert.deepEqual(resolve(s,q,'player').result,r.result);}return r.result;},step(intent,targetId){const r=this.act(intent,targetId);assert.equal(r.status,'committed',JSON.stringify(r));assert.equal(r.success,true,JSON.stringify(r));return r;}};}
test('normal fresh world activates prior Arcane and Runic refinement, without granting attained power',()=>{
 const s=fresh('arcane');validate(s);
 assert.equal(s.arcaneLaws['foundation-arcane'].refinementLaw.version,1);assert.equal(s.runicLaws['foundation-runic'].refinementLaw.version,1);
 assert.equal(s.arcane.a.circle,-1);assert.equal(s.runicLaws['foundation-runic'].materials['continental-inscription-plate'].durability,60);
 assert.equal(s.targets['asteria-arcane-barrier'].arcane.kind,'form-mana-barrier');
 assert.equal(s.actors.a.living.development.potential.some(x=>x.disciplines.includes('arcane')),true);
 assert.equal(s.souls['elaris-student-1'].proofs.length,0);
});
test('new Soul player genuinely earns third transformation, reserves, and a funded ward through public training',()=>{
 const h=harness(fresh('soul','elaris')),step=k=>h.step('cultivate-soul','elaris-soul-'+k);
 assert.equal(h.state.souls.a.proofs.length,0);assert.equal(h.state.soulLaws['foundation-soul'].refinementLaw.version,1);
 assert.equal(Object.keys(h.state.soulLaws['foundation-soul'].traits).length,47);
 assert.equal(h.act('cultivate-soul','elaris-soul-ward').status,'rejected');
 step('awaken');step('meditate');step('facet-1');step('facet-2');
 for(let i=0;i<4&&h.state.souls.a.perception<4;i++)step('study-perception');
 step('perceive');step('meditate');step('facet-3');step('facet-4');step('fortify');
 assert.equal(view(h.state,'a','player').soul.transformation.number,3);assert.ok(view(h.state,'a','player').soul.capacity>=50);
 while(h.state.souls.a.su<10)step('meditate');const before=h.state.souls.a.su;step('ward');assert.equal(h.state.souls.a.su,before-10);assert.ok(h.state.souls.a.ward.until>h.state.time);
});
test('Runic player earns real Orders I and II through paid material and proven inscriptions in Asteria',()=>{
 const h=harness(fresh('runic')),step=k=>h.step('cultivate-runic','continental-runic-'+k),l=h.state.runicLaws['foundation-runic'];
 assert.equal(h.state.runic.a.order,0);assert.equal(h.act('cultivate-runic','continental-runic-order-1').status,'rejected');
 for(const [glyph,key] of [['thermal-warm','warm'],['precision-1','precision']]){if(key==='precision')continue;while((h.state.runic.a.study[glyph]??0)<l.glyphs[glyph].study)step(key);}
 for(let i=1;i<=2;i++){if(i===2)while((h.state.runic.a.study['precision-1']??0)<l.glyphs['precision-1'].study)step('precision');h.step('buy','buy-continental-plate');step('draft-'+i);const p='continental-warm-pattern-'+i;while(h.state.runic.a.patterns[p]<l.mastery)step('practice-'+i);step('inscribe-'+i);h.step('attempt','continental-runic-prove-'+i);step('order-'+i);}
 assert.equal(h.state.runic.a.order,2);h.step('buy','buy-continental-plate');step('calibrate-2');assert.equal(h.state.runicArtifacts['continental-inscription-bench-2'].calibration.level,1);
 assert.equal(h.state.goods.stocks.a['continental-inscription-plate'],undefined);
});

test('Arcane player earns Circle II and a real mana barrier from the normal Academy curriculum',()=>{
 const s=fresh('arcane');s.actors.a.career={scholarship:{cp:20,skills:['research'],qualifications:[],mastery:{research:45},reputation:0}};
 const h=harness(s),step=k=>{if(k!=='ignite'&&k!=='circulate')while(h.state.actors.a.mana<24)h.step('cultivate-arcane','asteria-arcane-circulate');return h.step('cultivate-arcane','asteria-arcane-'+k);};
 h.step('move','road-asteria-academy');h.step('join','join-asteria-academy');step('ignite');
 assert.equal(h.act('cultivate-arcane','asteria-arcane-circle-1').status,'rejected');
 assert.equal(h.act('cultivate-arcane','asteria-arcane-barrier').status,'rejected');
 for(const [key,principle] of [['essence','flame'],['form','lance']])while((h.state.arcane.a.study[principle]??0)<4)step(key);
 step('weave');while(h.state.arcane.a.spells['academy-flame-lance'].practice<6)step('practice');step('prove');
 for(const family of ['channel','node','junction','affinity','formation'])step('open-'+family+'-1');
 step('circle-1');
 while((h.state.arcane.a.study.focus??0)<4)step('focus');
 step('focused-weave');while(h.state.arcane.a.spells['academy-focused-lance'].practice<6)step('focused-practice');step('focused-prove');
 for(const family of ['channel','node','junction','affinity','formation'])step('open-'+family+'-2');
 step('circle-2');
 while(h.state.actors.a.mana<20)step('circulate');
 const before=h.state.actors.a.mana;step('barrier');assert.equal(h.state.actors.a.mana,before-20);assert.ok(h.state.arcane.a.barrier.remaining>0);
 assert.equal(h.state.arcane.a.circle,2);
 while(h.state.actors.a.mana<40)step('circulate');
 h.step('move','road-asteria-academy-return');
 h.learn(h.state.targets['wild-asteria-strike-a'].context.requiresKnowledge.filter(k=>!h.state.actors.a.knowledge.includes(k)));
 h.step('move','road-wild-asteria');
 const beforeCast=h.state.actors.a.mana,option=view(h.state,'a','player').combatOptions.find(x=>x.targetId==='wild-asteria-native-flame');
 assert.equal(option.ready,true);assert.ok(option.expenditure.some(x=>x.resource==='mana'&&x.amount>0));
 assert.equal(h.act('attempt','wild-asteria-native-martial').status,'rejected');
 const hit=h.step('attempt','wild-asteria-native-flame');
 assert.equal(hit.combat.opponent,'wildlife-asteria');assert.ok(hit.combat.damage>0);assert.ok(h.state.actors.a.mana<beforeCast);
 assert.equal(h.state.targets['wild-asteria-native-flame'].context.uses,1);
 assert.equal(h.act('attempt','wild-asteria-native-focus').status,'rejected');
 h.step('attempt','wild-asteria-native-recover');
});

test('continental field opportunities preserve actual opponents, distinct native expenditures and existing knowledge gates',()=>{
 const s=fresh('arcane');validate(s);
 for(const region of ['valedorn','asteria','dravaryn','lythria','elaris']){
  const p='wild-'+region,base=s.targets[p+'-strike-a'];
  for(const k of ['flame','focus','focus-amplified','martial','martial-amplified','soul']){
   const t=s.targets[p+'-native-'+k];assert.equal(t.combat.opponent,base.combat.opponent);assert.equal(t.context.actorId,'a');assert.deepEqual(t.context.requiresKnowledge,base.context.requiresKnowledge);assert.equal(t.combat.repeatable,true);
  }
  assert.equal(s.targets[p+'-native-focus-amplified'].combat.investment,2);
  assert.equal(s.targets[p+'-native-soul'].soulAccess.minimum,9);
  assert.equal(s.targets[p+'-native-project-soul'].soul.su,s.soulLaws['foundation-soul'].manifestation.costs[0]);
 }
 const h=harness(s);h.learn(s.targets['wild-asteria-strike-a'].context.requiresKnowledge);h.step('move','road-wild-asteria');
 for(const k of ['flame','focus-amplified','martial','soul','arcane-counter'])assert.equal(h.act('attempt','wild-asteria-native-'+k).status,'rejected');
});
