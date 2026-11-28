import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view,worldView} from './engine.mjs';
import {populationWeights,inheritanceGrades} from './inheritance.mjs';
import {continentalDisciplines,nativePool} from './world-inheritance.mjs';
const fresh=creation=>createStartingWorld({campaignId:'heritage-world',playerName:'Mira',region:'valedorn',...(creation?{creation}:{})});
const gm=(s,intent,inputs)=>({requestId:'heritage-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs});
test('continental pools cover every native inheritance grade with the original rarity and private catalogue',()=>{
 const s=fresh();validate(s);assert.equal(Object.keys(s.birthRegions).length,5);
 for(const system of continentalDisciplines){const p=s.inheritancePools[nativePool(system)];assert.equal(p.nativeLaw,system+'-v1');assert.deepEqual(p.weights,populationWeights);
  for(const grade of inheritanceGrades)assert.ok(p.traits.some(k=>s.inheritanceCatalog[k].grade===grade),system+': '+grade);
  for(const k of p.traits.filter(k=>s.inheritanceCatalog[k].grade==='supreme'))assert.equal(s.supremeInheritances[k].nativeLaw,p.nativeLaw);
 }
 assert.equal(worldView(s,'player','a').inheritanceCatalog,undefined);
});
test('adult fresh native player draws once without publicly revealing latent traits or fabricating a birth event',()=>{
 const creation={origin:'commoner',discipline:'dimensional'},s=fresh(creation);validate(s);assert.deepEqual(s,fresh(creation));
 assert.equal(s.inheritanceDraws.a.length,1);assert.equal(s.inheritanceDraws.a[0].pool,nativePool('dimensional'));assert.equal(s.dimensional.a.proofs.length,0);
 assert.equal(view(s,'a','player').inheritances,undefined);assert.ok(!Object.values(s.supremeBirths??{}).some(x=>x.child==='a'));
 const r=resolve(s,gm(s,'gm-register',{inheritanceGenerate:{a:[nativePool('dimensional')]}}),'gm');assert.equal(r.result.status,'rejected');
});
test('actual family transmission has precedence over the population draw and grants no native rank',()=>{
 const s=fresh({origin:'noble-descendant',house:'house-aurevane'});validate(s);
 assert.equal(s.inheritanceDraws.a[0].trait,null);assert.equal(s.actors.a.living.development.constitutions.length,1);assert.equal(s.actors.a.living.development.constitutions[0].expression,'dormant');assert.equal(s.arcane.a.circle,-1);
});
test('materialised residents can enter other native disciplines and receive only dormant population inheritance',()=>{
 const s=fresh(),q=gm(s,'gm-populate',{location:'valedorn-capital',count:1,discipline:'soul'}),r=resolve(s,q,'gm');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));const n=r.state,a=r.result.world.population[0];validate(n);
 assert.equal(n.souls[a].proofs.length,0);assert.equal(n.souls[a].su,0);assert.equal(n.inheritanceDraws[a][0].pool,nativePool('soul'));assert.ok((n.actors[a].living.development.constitutions??[]).every(c=>c.expression==='dormant'));assert.deepEqual(resolve(n,q,'gm').result,r.result);
});
