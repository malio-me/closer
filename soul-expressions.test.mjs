import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateSoulLaw,registerSoul,validateSoul,prepareSoul,applySoul,prepareSoulAccess,applySoulAccess,prepareAppliedSoulInsight,applySoulInsight,soulAfter,soulView} from './soul.mjs';
import {withSoulRefinement,applySpiritualWard} from './soul-refinement.mjs';
const a='practitioner',q={actorId:a,intent:'cultivate-soul',targetId:'train'};
function setup(grade='F',refined=true){const s={time:0,revision:1,rng:1,actors:{[a]:{location:'hall',mana:100,knowledge:['clue'],living:{health:{hp:100,maxHp:100,injuries:[]}}}},targets:{},world:{facts:{clue:{kind:'fact'},answer:{kind:'fact'}}}};registerSoul(s,{soulLaws:{sc:refined?withSoulRefinement(candidateSoulLaw(2)):candidateSoulLaw(2)},soulEnroll:{[a]:{law:'sc',talent:{group:'spirit',disciplines:['soul'],profile:grade}}}});validateSoul(s);return s;}
const view=s=>soulView(s,a).soul,m=s=>s.souls[a];
function action(s,kind,su=0,extra={},success=true){const t=s.targets.train={location:'hall',progress:0,soul:{law:'sc',kind,seconds:3,cost:0,dc:10,su,...extra}};validateSoul(s);const p=prepareSoul(s,q,t);assert.equal(p.reason,undefined,JSON.stringify({kind,p}));s.time+=3;s.revision++;const r=applySoul(s,q,p,success);validateSoul(s);return r;}
const meditate=s=>action(s,'meditate',0,{effort:100});
function ensure(s,n){while(m(s).su<n)meditate(s);}
function open(s,subject){ensure(s,1);action(s,'open-structure',1,{subject});}
function study(s,kind){ensure(s,1);action(s,kind,1,{effort:100});}
function advance(s,kind,i){const cost=s.soulLaws.sc.stageCosts[i];ensure(s,cost);action(s,kind,cost);}
function third(grade='F',refined=true){const s=setup(grade,refined);advance(s,'awaken',0);open(s,'facet-1');open(s,'facet-2');study(s,'study-perception');advance(s,'perceive',1);open(s,'facet-3');open(s,'facet-4');advance(s,'fortify',2);return s;}
function sixth(grade='F',refined=true){const s=third(grade,refined);for(let i=5;i<=6;i++)open(s,'facet-'+i);for(let i=1;i<=6;i++)open(s,'channel-'+i);study(s,'study-resonance');advance(s,'resonate',3);for(let i=1;i<=6;i++)open(s,'node-'+i);action(s,'gather-essence',0,{effort:100,stock:100});advance(s,'condense',4);advance(s,'core',5);return s;}

import {soulHeritage} from './soul-identity.mjs';
import {deepenSoulLaw} from './soul-architecture.mjs';
import {retainOrigin} from './soul-origin.mjs';
import {expressionRetainedAction} from './soul-expressions.mjs';
function inherited(id,refined=true){
 const s=setup('SS',refined),h=soulHeritage(2);
 s.soulLaws.sc=deepenSoulLaw({...s.soulLaws.sc,traits:{[id]:h.traits[id]}},2);
 s.actors[a].living.development.constitutions.push({id,nativeLaw:'soul-v1',expression:'dormant'});
 s.lifecycles={[a]:{ageSeconds:0,registeredAt:0}};
 advance(s,'awaken',0);
 for(let i=1;i<=2;i++)open(s,'facet-'+i);
 study(s,'study-perception');advance(s,'perceive',1);
 for(let i=3;i<=4;i++)open(s,'facet-'+i);
 advance(s,'fortify',2);
 if(h.traits[id].minimum<=3)action(s,'awaken-trait',0,{subject:id});
 for(let i=5;i<=6;i++)open(s,'facet-'+i);
 for(let i=1;i<=6;i++)open(s,'channel-'+i);
 study(s,'study-resonance');advance(s,'resonate',3);
 for(let i=1;i<=6;i++)open(s,'node-'+i);
 action(s,'gather-essence',0,{effort:100,stock:100});advance(s,'condense',4);if(h.traits[id].minimum>3)action(s,'awaken-trait',0,{subject:id});advance(s,'core',5);
 for(let i=1;i<=3;i++)open(s,'anchor-'+i);
 advance(s,'palace',6);
 return s;
}
function evolve(s,id,step){const b=s.soulLaws.sc.traits[id].architecture.stages[step-1];ensure(s,b.su);action(s,'evolve-soul-constitution',b.su,{subject:id,step});}
const heart='sovereign-resonance-heart',cycle='beyond-cycle';
function heartReady(){const s=inherited(heart);evolve(s,heart,1);evolve(s,heart,2);ensure(s,200);action(s,'raise-soul-ward',10);return s;}
const expression=(s,kind,subject,su)=>({location:'hall',progress:0,soul:{law:'sc',kind,seconds:3,cost:0,dc:10,su,subject}});
const damage={onFailure:{damage:100,damageKind:'spiritual'}};
test('evolved Resonance Heart attunes through actual native progression and stores only paid absorbed damage',()=>{const s=heartReady(),before=m(s).su;action(s,'attune-resonance-ward',12,{subject:heart});assert.equal(m(s).su,before-12);assert.equal(m(s).resonanceWard.charge,0);const r=applySpiritualWard(s,a,{},damage,false);assert.equal(r.report.absorbed,54);assert.equal(r.report.suSpent,108);assert.equal(r.report.resonanceStored,27);assert.equal(m(s).resonanceWard.charge,27);assert.equal(m(s).su,before-120);validateSoul(s);});
test('resonance discharge spends SU and stored charge only on success, restoring bounded coherence',()=>{const s=heartReady();action(s,'attune-resonance-ward',12,{subject:heart});applySpiritualWard(s,a,{},damage,false);m(s).coherence=100;const before=m(s).su;action(s,'discharge-resonance',4,{subject:heart},false);assert.equal(m(s).su,before-4);assert.equal(m(s).resonanceWard.charge,27);assert.equal(m(s).coherence,100);action(s,'discharge-resonance',4,{subject:heart});assert.equal(m(s).coherence,120);assert.equal(m(s).resonanceWard.charge,7);assert.equal(m(s).integrity,100);assert.equal(s.actors[a].living.health.hp,100);});
test('ward expiry, replacement and lowering cannot recycle stored resonance or fabricate charge',()=>{const s=heartReady();action(s,'attune-resonance-ward',12,{subject:heart});applySpiritualWard(s,a,{},damage,false);assert.equal(prepareSoul(s,q,expression(s,'attune-resonance-ward',heart,12)).reason,'soul-capability');s.time=m(s).ward.until+1;assert.equal(prepareSoul(s,q,expression(s,'discharge-resonance',heart,4)).reason,'soul-capability');ensure(s,200);action(s,'raise-soul-ward',10);assert.equal(m(s).resonanceWard,undefined);action(s,'attune-resonance-ward',12,{subject:heart});action(s,'lower-soul-ward',0);assert.equal(m(s).resonanceWard,undefined);});
test('unevolved or legacy inheritance cannot attune; forged charge fails native validation',()=>{const s=inherited(heart);evolve(s,heart,1);ensure(s,200);action(s,'raise-soul-ward',10);assert.equal(prepareSoul(s,q,expression(s,'attune-resonance-ward',heart,12)).reason,'soul-capability');const l=inherited(heart,false);l.targets.invalid=expression(l,'attune-resonance-ward',heart,12);assert.throws(()=>validateSoul(l),/expression/);const n=heartReady();action(n,'attune-resonance-ward',12,{subject:heart});m(n).resonanceWard.charge=71;assert.throws(()=>validateSoul(n),/resonance ward/);});
function retained(){const s=inherited(cycle);evolve(s,cycle,1);evolve(s,cycle,2);ensure(s,100);action(s,'prepare-supreme-origin',5,{subject:cycle});s.revision++;s.actors[a].living.health.hp=0;s.lifecycles[a].death={revision:s.revision,time:s.time};assert.ok(retainOrigin(s,a,s.lifecycles[a].death));m(s).su=0;m(s).coherence=50;validateSoul(s);return s;}
test('Cycle Anchor Renewal requires actual retained identity, finite essence and independent successful action',()=>{const s=retained(),t=expression(s,'renew-cycle-anchor',cycle,0),before=m(s).essence;assert.equal(expressionRetainedAction(s,q,t),true);action(s,'renew-cycle-anchor',0,{subject:cycle},false);assert.equal(m(s).essence,before-8);assert.equal(m(s).su,0);action(s,'renew-cycle-anchor',0,{subject:cycle});assert.equal(m(s).essence,before-16);assert.equal(m(s).su,105);assert.equal(m(s).coherence,65);assert.equal(s.actors[a].living.health.hp,0);assert.equal(m(s).proofs.length,7);});
test('living, reincarnated, ascended, displaced or exhausted soul cannot renew anchor',()=>{const s=retained(),t=expression(s,'renew-cycle-anchor',cycle,0);s.reincarnations={[a]:{body:'next'}};assert.equal(expressionRetainedAction(s,q,t),false);delete s.reincarnations;s.divinities={newGod:{mortal:a}};assert.equal(expressionRetainedAction(s,q,t),false);delete s.divinities;s.actors[a].location='elsewhere';assert.equal(expressionRetainedAction(s,q,t),false);s.actors[a].location='hall';m(s).essence=7;assert.equal(prepareSoul(s,q,t).reason,'soul-essence');delete s.lifecycles[a].death;s.actors[a].living.health.hp=100;assert.equal(expressionRetainedAction(s,q,t),false);});
