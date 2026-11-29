import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateTransmutationLaw,genesisStages,genesisAxes,registerTransmutation,validateTransmutation,validateTransmutationTarget,prepareTransmutation,applyTransmutation,transmutationView} from './transmutation.mjs';
import {validateGoods} from './goods.mjs';
function setup(profile='F'){
 const s={time:0,rng:1234,actors:{a:{location:'garden',mana:100000,knowledge:[],living:{health:{hp:60,maxHp:100,injuries:[{id:'wound-heart',site:'heart',description:'Damaged heart',blocks:['exertion']},{id:'wound-arm',site:'arm',description:'Cut'}]}}}},targets:{},goods:{items:{fruit:{name:'Nutrient fruit',kind:'food'},biomass:{name:'Living substrate',kind:'material'}},recipes:{},stocks:{a:{fruit:10000,biomass:1000}}}};
 registerTransmutation(s,{transmutationLaws:{lt:withAdvancedTransmutation(withIntermediateTransmutation(candidateTransmutationLaw('fruit','biomass')))},transmutationEnroll:{a:{law:'lt',talent:{group:'life',disciplines:['transmutation'],profile}}}});validateTransmutation(s);validateGoods(s);return s;
}
const t=(kind,extra={})=>({location:'garden',progress:0,transmutation:{law:'lt',kind,seconds:8,dc:1,...extra}});
const use=application=>({location:'garden',progress:0,context:{actorId:'a',seconds:2,cost:1,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},transmutationUse:{law:'lt',application}});
const m=s=>s.transmutation.a,l=s=>s.transmutationLaws.lt,v=s=>transmutationView(s,'a').transmutation,q={actorId:'a'},plan=(s,t)=>prepareTransmutation(s,q,t);
function act(s,t,success=true){validateTransmutationTarget(s,t);const p=plan(s,t);assert.equal(p.reason,undefined,JSON.stringify({target:t,p}));assert.ok(s.actors.a.mana>=p.action.cost);s.actors.a.mana-=p.action.cost;s.time+=p.action.seconds;const r=applyTransmutation(s,q,p,success);validateTransmutation(s);validateGoods(s);return r;}
function refill(s){
 while(m(s).strain){if(m(s).metabolic<4)act(s,t('nourish',{amount:4}));act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s).strain/3))}));}
 while(m(s).gcu<v(s).charge.capacity){if(m(s).metabolic<4)act(s,t('nourish',{amount:4}));act(s,t('generate-charge',{amount:4}));}
 while(m(s).metabolic<l(s).metabolic)act(s,t('nourish',{amount:4}));
 if(m(s).strain){act(s,t('regulate',{amount:1}));}
}
function open(s,k){if(!m(s).open.includes(k)){refill(s);act(s,t('open-position',{subject:k}));}}
function axis(s,a,n=4,deep=false){open(s,a+'-axis');for(let j=1;j<=n;j++)open(s,a+'-channel-'+j);if(deep){for(let j=1;j<=n;j++)open(s,a+'-node-'+j);for(let j=1;j<=n;j++)open(s,a+'-locus-'+j);}}
function learn(s,k){refill(s);act(s,t('study',{subject:k,effort:6}));}
function ready2(s){act(s,use('perceive'));axis(s,'cellular',2);axis(s,'metabolic',2);learn(s,'vital');refill(s);return s;}
function ready3(s){act(s,t('attune'));axis(s,'cellular',4);for(let j=1;j<=4;j++)open(s,'cellular-node-'+j);learn(s,'cellular');refill(s);return s;}
function ready4(s){act(s,use('cellular'));axis(s,'regenerative',4,true);learn(s,'tissue');refill(s);return s;}
function ready5(s){act(s,t('reconstruct-tissue',{amount:2}));axis(s,'circulatory',4,true);learn(s,'organ');refill(s);return s;}
function reach(s,n){if(n===1){act(s,use('perceive'));return s;}ready2(s);if(n===2){act(s,t('attune'));return s;}ready3(s);if(n===3){act(s,use('cellular'));return s;}ready4(s);if(n===4){act(s,t('reconstruct-tissue',{amount:2}));return s;}ready5(s);act(s,t('restore-organ',{subject:'wound-heart',organ:'heart'}));return s;}

import {withIntermediateTransmutation,prepareBiologicalProtection,applyBiologicalProtection} from './transmutation-middle.mjs';
import {preparePhysical,applyPhysical} from './physical-health.mjs';
const mod=k=>t('modify-organ',{subject:k}),integration=(a,b)=>t('integrate-systems',{subject:a,other:b}),adapt=k=>t('activate-adaptation',{subject:k}),refine=k=>t('refine-constitution',{subject:k});
const axes={heart:'circulatory',lung:'respiratory',brain:'neural',immune:'immune',bone:'skeletal',muscle:'muscular'};
const pairs={environment:['heart','lung'],kinetic:['bone','muscle'],magical:['brain','immune']};
const forms={environment:'endurance',kinetic:'resilience',magical:'regulation'};
function deepen(s,a,n){axis(s,a,4);for(let j=1;j<=Math.min(n,12);j++)open(s,a+'-node-'+j);for(let j=1;j<=n;j++)open(s,a+'-locus-'+j);}
function prepareVI(s,mode='environment'){reach(s,5);for(const k of pairs[mode])deepen(s,axes[k],8);learn(s,'modification');refill(s);return s;}
function prepareVII(s,mode='environment'){prepareVI(s,mode);for(const k of pairs[mode]){refill(s);act(s,mod(k));}deepen(s,'cellular',12);deepen(s,'metabolic',12);learn(s,'integration');refill(s);return s;}
function prepareVIII(s,mode='environment'){prepareVII(s,mode);act(s,integration(...pairs[mode]));deepen(s,'regenerative',12);deepen(s,'immune',12);learn(s,'adaptation');refill(s);return s;}
function hazard(s,kind,damage=20,seconds=2){const target={location:'garden',physical:{onSuccess:{damage,damageKind:kind}}};const p=prepareBiologicalProtection(s,'a',target,seconds);const physical=preparePhysical(s.actors.a,target,s.time,'hazard');s.time+=seconds;const result=applyBiologicalProtection(s,'a',p,physical,true);const health=applyPhysical(s.actors.a,result.plan,true);validateTransmutation(s);return {result,health};}
function prepareIX(s,mode='environment'){prepareVIII(s,mode);act(s,adapt(mode));hazard(s,mode);deepen(s,'endocrine',16);deepen(s,'integrative',16);learn(s,'refinement');refill(s);return s;}

import {withAdvancedTransmutation,validateGenesisSites} from './transmutation-advanced.mjs';
import {validateDevelopment} from './living-actor.mjs';
import {prepareGoods} from './goods.mjs';
function extended(){
 const s=setup();s.world={entities:{grove:{kind:'structure'}},facts:{'grove-fact':{entityId:'grove',kind:'fact'}}};s.actors.a.knowledge.push('grove-fact');
 s.actors.b={location:'garden',mana:100,knowledge:[],living:{health:{hp:100,maxHp:100,injuries:[]}}};
 s.goods.stocks.b={};s.goods.stocks.grove={};registerTransmutation(s,{transmutationEnroll:{b:{law:'lt',talent:{group:'other',disciplines:['transmutation'],profile:'F'}}},genesisSites:{grove:{law:'lt',owner:'a',location:'garden',fact:'grove-fact',output:'fruit'}}});
 const p=prepareTransmutation(s,{actorId:'b'},use('perceive'));assert.equal(p.reason,undefined);s.actors.b.mana-=p.action.cost;s.time+=p.action.seconds;applyTransmutation(s,{actorId:'b'},p,true);validateTransmutation(s);return s;
}
const im=t('imprint-heredity',{subject:'endurance'}),offer=t('offer-symbiosis',{subject:'b'}),accept=t('accept-symbiosis',{subject:'a'}),share=t('share-genesis',{subject:'b',amount:4}),form=t('activate-metamorphosis',{subject:'endurance'}),grow=t('grow-architecture',{subject:'grove'}),cultivate=t('cultivate-architecture',{subject:'grove'}),harvest=t('harvest-architecture',{subject:'grove',amount:5});
function other(s,x){validateTransmutationTarget(s,x);const q={actorId:'b'},p=prepareTransmutation(s,q,x);assert.equal(p.reason,undefined,JSON.stringify(p));s.actors.b.mana-=p.action.cost;s.time+=p.action.seconds;applyTransmutation(s,q,p,true);validateTransmutation(s);return p;}
function prepareX(s){prepareIX(s);act(s,refine('endurance'));deepen(s,'hereditary',20);deepen(s,'endocrine',20);learn(s,'heredity');refill(s);return s;}
function prepareXI(s){prepareX(s);act(s,im);deepen(s,'immune',24);deepen(s,'integrative',24);learn(s,'symbiosis');refill(s);return s;}
function prepareXII(s){prepareXI(s);act(s,offer);other(s,accept);act(s,share);deepen(s,'cellular',28);deepen(s,'regenerative',28);learn(s,'metamorphosis');refill(s);return s;}
function prepareXIII(s){prepareXII(s);act(s,form);act(s,use('metamorphic'));deepen(s,'hereditary',32);deepen(s,'integrative',32);deepen(s,'cellular',32);deepen(s,'regenerative',32);open(s,'cellular-integration');open(s,'regenerative-integration');learn(s,'architecture');refill(s);return s;}
test('advanced law opt-in; site must be registered empty with legitimate owner, fact and output',()=>{const s=extended();assert.equal(l(s).maxStage,13);assert.throws(()=>withAdvancedTransmutation(l(s)),/builder/);assert.throws(()=>registerTransmutation(s,{genesisSites:{other:{...s.genesisSites.grove,growth:{cycles:1}}}}),/site registration/);s.goods.stocks.grove.fruit=1;assert.throws(()=>validateGenesisSites(s),/unformed Genesis stock/);});
test('imprint needs earned hereditary anatomy and real substrate, no ancestry changes or inherited grant',()=>{const s=prepareX(extended()),dev=s.actors.a.living.development,before=s.goods.stocks.a.biomass;act(s,im,false);assert.equal(dev.constitutions.length,0);assert.equal(s.goods.stocks.a.biomass,before-10);refill(s);act(s,im);assert.equal(v(s).stage.number,10);assert.deepEqual(dev.constitutions,[{id:'genesis-imprint-endurance',nativeLaw:'transmutation-v1',origin:'acquired',expression:'expressed'}]);assert.deepEqual(dev.ancestry.lineages,[]);validateDevelopment(dev);assert.equal(v(s).hereditaryImprint.transmissible,false);m(s).gcu=0;assert.equal(plan(s,t('generate-charge',{amount:2})).chargeGain,18);});
test('symbiotic offer is not consent; independent partner acceptance is required, not automatic',()=>{const s=prepareXI(extended());assert.equal(plan(s,share).reason,'genesis-capability');assert.equal(prepareTransmutation(s,{actorId:'b'},accept).reason,'genesis-capability');act(s,offer);assert.equal(s.transmutation.b.bond,undefined);assert.equal(plan(s,share).reason,'genesis-capability');assert.equal(other(s,accept).action.dc,0);assert.equal(m(s).bond.status,'active');assert.equal(s.transmutation.b.bond.status,'active');assert.equal(v(s).stage.number,10);});
test('symbiotic transfer conserves actual energy and failure does not credit recipient or proof',()=>{const s=prepareXI(extended());act(s,offer);other(s,accept);const before=m(s).gcu;act(s,share,false);assert.equal(m(s).gcu,before-6);assert.equal(s.transmutation.b.gcu,0);assert.equal(v(s).stage.number,10);act(s,share);assert.equal(m(s).gcu,before-12);assert.equal(s.transmutation.b.gcu,4);assert.equal(v(s).stage.number,11);});
test('withdrawal is independently available, blocks further transfer; capacity and locality enforced',()=>{const s=prepareXI(extended());act(s,offer);other(s,accept);s.transmutation.b.gcu=27;assert.equal(plan(s,share).reason,'genesis-capability');s.transmutation.b.gcu=0;s.actors.b.location='elsewhere';assert.equal(plan(s,share).reason,'genesis-capability');const leave={...t('withdraw-symbiosis',{subject:'a'}),location:'elsewhere'};other(s,leave);assert.equal(m(s).bond,undefined);assert.equal(s.transmutation.b.bond,undefined);assert.equal(plan(s,share).reason,'genesis-capability');});
test('metamorphosis requires actual contextual proof; failed uses expend reserve and form capacity',()=>{const s=prepareXII(extended());assert.equal(plan(s,use('metamorphic')).reason,'genesis-capability');act(s,form);assert.equal(v(s).stage.number,11);const before=m(s).gcu;assert.equal(plan(s,use('metamorphic')).modifier,6);act(s,use('metamorphic'),false);assert.equal(m(s).form.remaining,2);assert.equal(m(s).gcu,before-6);assert.equal(v(s).stage.number,11);act(s,use('metamorphic'));assert.equal(v(s).stage.number,12);assert.equal(m(s).form.remaining,1);s.actors.a.living.health.injuries.push({id:'new',site:'heart',description:'injury'});assert.equal(plan(s,use('metamorphic')).reason,'genesis-capability');});
test('form expiry and native context exclusivity',()=>{const s=prepareXII(extended());act(s,form);s.time=m(s).form.until;assert.equal(plan(s,use('metamorphic')).reason,'genesis-capability');assert.throws(()=>validateTransmutationTarget(s,{...use('metamorphic'),arcaneUse:{}}),/transmutation use/);});
test('living architecture uses material-backed creation at registered local site, not automatic goods',()=>{const s=prepareXIII(extended()),before=s.goods.stocks.a.biomass;act(s,grow,false);assert.equal(s.genesisSites.grove.growth,undefined);assert.deepEqual(s.goods.stocks.grove,{});assert.equal(s.goods.stocks.a.biomass,before-12);refill(s);act(s,grow);assert.equal(v(s).stage.number,13);assert.equal(s.goods.stocks.grove.fruit,6);assert.equal(s.genesisSites.grove.growth.cycles,1);assert.equal(plan(s,grow).reason,'genesis-capability');});
test('cultivation and harvest use shared inventory, cap stock and bar ordinary trade access',()=>{const s=prepareXIII(extended());act(s,grow);refill(s);act(s,cultivate,false);assert.equal(s.goods.stocks.grove.fruit,6);refill(s);for(let j=0;j<3;j++){act(s,cultivate);refill(s);}assert.equal(s.goods.stocks.grove.fruit,24);assert.equal(plan(s,cultivate).reason,'genesis-capability');const prior=s.goods.stocks.a.fruit;act(s,harvest);assert.equal(s.goods.stocks.grove.fruit,19);assert.equal(s.goods.stocks.a.fruit,prior+5);const trade={location:'garden',progress:0,goods:{kind:'gather',item:'fruit',vendor:'grove',quantity:1,price:0,cost:0,seconds:1,dc:0,uses:1}};assert.ok(prepareGoods(s,s.actors.a,trade,{actorId:'a',intent:'gather'}).reason);s.targets.trade=trade;assert.throws(()=>validateGoods(s),/trade target/);});
test('all thirteen stages earned from enrollment; no fabricated proof, lineage or site',()=>{const s=prepareXIII(extended());act(s,grow);assert.deepEqual(m(s).proofs.slice(-4),['heredity','symbiosis','metamorphosis','architecture']);assert.equal(v(s).stage.next,'Species Reconstruction');s.actors.a.living.development.constitutions=[];assert.throws(()=>validateTransmutation(s),/invalid Genesis actor/);});

import {validateCombat,prepareCombat,incomingCombat,applyReposition} from './combat.mjs';
test('native metamorphic strike uses its own active form and reserves without rewriting the opponent',()=>{
 const s=prepareXII(extended());act(s,form);s.revision=0;s.actors.c={location:'garden',attribute:10,proficiency:0,living:{health:{hp:100,maxHp:100,injuries:[]}}};
 const strike={...use('metamorphic'),combat:{kind:'strike',opponent:'c',damage:10,damageKind:'kinetic',scaling:'native'}};s.targets.strike=strike;validateTransmutation(s);validateCombat(s);
 const native=plan(s,strike),request={actorId:'a',intent:'attempt',targetId:'strike'},combat=prepareCombat(s,request,strike,2,{transmutation:native});assert.equal(combat.reason,undefined);assert.equal(combat.offense.system,'transmutation');assert.ok(combat.offense.potentialDamage>10);
 const expired=structuredClone(s);expired.time=expired.transmutation.a.form.until;assert.equal(plan(expired,strike).reason,'genesis-capability');
 const prior={gcu:m(s).gcu,metabolic:m(s).metabolic,remaining:m(s).form.remaining,hp:s.actors.a.living.health.hp};act(s,strike);const damage=applyPhysical(s.actors.c,incomingCombat(s,combat,true),true);
 assert.equal(m(s).gcu,prior.gcu-6);assert.equal(m(s).metabolic,prior.metabolic-2);assert.equal(m(s).form.remaining,prior.remaining-1);assert.equal(s.actors.a.living.health.hp,prior.hp);assert.equal(damage.hpDelta,-combat.offense.potentialDamage);assert.equal(s.actors.c.living.health.hp,100-combat.offense.potentialDamage);assert.equal(s.transmutation.c,undefined);validateTransmutation(s);
});


test('earned Genesis endurance form funds local movement, expends actual form use and respects expiry',()=>{
 const s=prepareXIII(extended());s.embodiedAscension=true;s.revision=0;Object.assign(s.actors.a.living.health,{stamina:100,maxStamina:100});s.actors.a.combatCoordinates={location:'garden',x:0,y:0};
 // Existing form has already proved metamorphosis; renew only through
 // native activation if its duration was consumed by further training.
 if(m(s).form.until<=s.time||!m(s).form.remaining){refill(s);act(s,form);}
 const context={actorId:'a',description:'Known corridor',dc:1,cost:1,seconds:2,uses:1,requiresKnowledge:[],successFacts:[]},combat={kind:'reposition',from:{x:0,y:0},to:{x:60,y:0},requires:['movement'],repeatable:true};
 s.targets.walk={location:'garden',progress:0,context,combat};s.targets.dash={location:'garden',progress:0,context,combat:{...combat,reinforcement:true},transmutationUse:{law:'lt',application:'metamorphic'}};
 validateCombat(s);const request={actorId:'a',intent:'attempt',targetId:'dash'},native=plan(s,s.targets.dash),p=prepareCombat(s,request,s.targets.dash,2,{transmutation:native}),ordinary=prepareCombat(s,{...request,targetId:'walk'},s.targets.walk,2);
 assert.equal(p.reason,undefined);assert.equal(p.reinforcement.form,'endurance');assert.ok(p.seconds<ordinary.seconds);
 const expired=structuredClone(s);expired.transmutation.a.form.until=expired.time+2;const expiredNative=plan(expired,expired.targets.dash);assert.equal(prepareCombat(expired,request,expired.targets.dash,2,{transmutation:expiredNative}).reason,'combat-reinforcement-expiring');
 const before={gcu:m(s).gcu,metabolic:m(s).metabolic,remaining:m(s).form.remaining};
 s.time+=p.seconds;applyTransmutation(s,request,native,true);const moved=applyReposition(s,request,p,true);
 assert.equal(moved.moved,true);assert.equal(s.actors.a.combatCoordinates.x,60);assert.equal(m(s).gcu,before.gcu-6);assert.equal(m(s).metabolic,before.metabolic-2);assert.equal(m(s).form.remaining,before.remaining-1);assert.equal(m(s).proofs.length,12);validateTransmutation(s);
});
