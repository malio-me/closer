import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateCovenantLaw,covenantGrades,nexusCounts,registerCovenant,validateCovenant,validateCovenantTarget,prepareCovenant,applyCovenant,covenantView} from './covenant.mjs';
const a='a',b='spirit';
function setup(){
 const actor=(knowledge)=>({location:'grove',mana:100000,knowledge,living:{health:{hp:100,maxHp:100,injuries:[]}}});
 const s={time:0,rng:1234,actors:{a:actor(['fact-pact','fact-pact2']),spirit:actor(['fact-spirit','fact-song','fact-private','fact-pact','fact-pact2'])},targets:{},world:{entities:{spirit:{kind:'spirit',links:[{kind:'actor',id:b}]},pact:{kind:'covenant'},pact2:{kind:'covenant'}},facts:{'fact-spirit':{entityId:'spirit',kind:'fact'},'fact-song':{entityId:'spirit',kind:'fact'},'fact-private':{entityId:'spirit',kind:'fact'},'fact-pact':{entityId:'pact',kind:'fact'},'fact-pact2':{entityId:'pact2',kind:'fact'}}}};
 s.actors.spirit.agency={shareable:['fact-song','fact-spirit']};
 const pact={law:'cv',initiator:a,spirit:b,fact:'fact-pact',duration:3600,terms:{initiator:3,spirit:4}};
 registerCovenant(s,{covenantLaws:{cv:withCovenantInfrastructure(withCovenantIdentity(withApexCovenant(withAdvancedCovenant(withIntermediateCovenant(candidateCovenantLaw())))))},covenantEnroll:{a:{law:'cv',talent:{group:'cv',disciplines:['covenant'],profile:'F'},focus:'perception'},spirit:{law:'cv',talent:{group:'spiritual',disciplines:['covenant'],profile:'F'}}},spirits:{spirit:{fact:'fact-spirit',axis:1,nature:'wind'}},covenantPacts:{pact,pact2:{...pact,fact:'fact-pact2'}}});validateCovenant(s);return s;
}
const t=(kind,extra={})=>({location:'grove',progress:0,covenant:{law:'cv',kind,seconds:8,dc:1,...extra}});
const p=(kind,subject='pact')=>t(kind,{subject});
const use={location:'grove',progress:0,context:{actorId:a,seconds:4,cost:2,dc:1,uses:1,requiresKnowledge:[],successFacts:[]},covenantUse:{law:'cv',pact:'pact'}};
const m=(s,x=a)=>s.covenant[x],v=(s,x=a)=>covenantView(s,x).covenant,plan=(s,x,who=a)=>prepareCovenant(s,{actorId:who,intent:'cultivate-covenant'},x);
function act(s,x,who=a,success=true){validateCovenantTarget(s,x);const q={actorId:who,intent:'cultivate-covenant',targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p=prepareCovenant(s,q,x);assert.equal(p.reason,undefined,JSON.stringify({target:x,who,p}));assert.ok(s.actors[who].mana>=p.action.cost);s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const r=applyCovenant(s,q,p,success);if(success&&p.travel)s.actors[who].location=p.travel.to;if(x.context&&q.targetId)s.targets[q.targetId]={...x,context:{...x.context,uses:x.context.uses-1}};validateCovenant(s);return r;}
function refill(s,who=a){while(m(s,who).strain)act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s,who).strain/3))}),who);while(m(s,who).cru<v(s,who).resonance.capacity)act(s,t('resonate',{amount:4}),who);while(m(s,who).strain)act(s,t('regulate',{amount:Math.min(4,Math.ceil(m(s,who).strain/3))}),who);}
function open(s,k){refill(s);act(s,t('open-position',{subject:k}));}
function learn(s,k){refill(s);act(s,t('study',{subject:k,effort:6}));}
function perception(s){act(s,p('perceive-spirit',b));act(s,p('perceive-spirit',b),b);return s;}
function communionReady(s){perception(s);for(let j=1;j<=8;j++)open(s,'facet-'+j);learn(s,'communication');refill(s);return s;}
function commune(s){act(s,t('offer-communion',{subject:a,fact:'fact-song'}),b);act(s,p('receive-communion',b));return s;}
function attuneReady(s){commune(communionReady(s));for(let j=1;j<=8;j++)open(s,'axis-'+j);for(const j of [1,2,3,4,5,6,7,8,13])open(s,'channel-'+j);learn(s,'resonance');refill(s);return s;}
function bindingReady(s){attuneReady(s);act(s,p('attune-spirit',b));for(const j of [1,2,3,4,5,6,7,8,13])open(s,'node-'+j);open(s,'chamber-1');learn(s,'reciprocity');refill(s);refill(s,b);return s;}
function accepted(s){act(s,p('offer-pact'));act(s,p('accept-pact'),b);return s;}
function seal(s){accepted(s);act(s,p('seal-pact'));return s;}
function harmonyReady(s){seal(bindingReady(s));act(s,p('withdraw-pact'));for(let j=1;j<=8;j++)open(s,'link-'+j);learn(s,'harmony');refill(s);refill(s,b);return s;}
// Prepare harmony anatomy while first pact is withdrawn; second independent pact proves shared practice.
function completed(s){harmonyReady(s);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));return s;}
const use2={...use,covenantUse:{law:'cv',pact:'pact2'}};

import {withIntermediateCovenant} from './covenant-middle.mjs';
const amend=k=>p(k,'pact2'),cooperative={...use2,covenantUse:{...use2.covenantUse,mode:'cooperative'}},projection={...use2,covenantUse:{...use2.covenantUse,mode:'projection'}},embodiment={...use2,covenantUse:{...use2.covenantUse,mode:'embodiment'}};
const auth=(target='cooperative',kind='authorize-technique',loc='grove')=>({...t(kind,{subject:'pact2',target}),location:loc});
const move={location:'hill',progress:0,travel:{to:'grove',cost:3,seconds:8,knowledge:'fact-route',requires:['walk']}};
function ext(){const s=setup();s.targets={cooperative,projection,embodiment,route:move};return s;}
function openOnce(s,k){if(!m(s).open.includes(k))open(s,k);}
function readyVI(s){harmonyReady(s);for(let j=1;j<=96;j++)openOnce(s,'channel-'+j);for(let j=1;j<=144;j++)openOnce(s,'node-'+j);for(let j=1;j<=264;j++)openOnce(s,'link-'+j);for(let j=9;j<=12;j++)openOnce(s,'facet-'+j);
 refill(s);refill(s,b);act(s,p('offer-pact','pact2'));act(s,p('accept-pact','pact2'),b);act(s,p('seal-pact','pact2'));act(s,p('contribute-resonance','pact2'),b);act(s,p('contribute-resonance','pact2'));act(s,use2);for(let j=2;j<=12;j++)openOnce(s,'chamber-'+j);learn(s,'specificity');refill(s);refill(s,b);return s;}
function readyVII(s){readyVI(s);act(s,amend('propose-amendment'));act(s,amend('accept-amendment'),b);act(s,amend('seal-amendment'));learn(s,'coordination');refill(s);refill(s,b);return s;}
function readyVIII(s){readyVII(s);act(s,auth(),b);act(s,s.targets.cooperative);learn(s,'projection');refill(s);refill(s,b);s.actors.spirit.location='hill';return s;}
function readyIX(s){readyVIII(s);act(s,auth('projection','project-spirit','hill'),b);act(s,s.targets.projection);learn(s,'embodiment');refill(s);s.actors.spirit.location='grove';refill(s,b);s.actors.spirit.location='hill';s.actors.spirit.knowledge.push('fact-route');return s;}
function getPlan(s,target,who=a,key){return prepareCovenant(s,{actorId:who,targetId:key},target);}
const embody={...t('embody-spirit',{subject:'pact2',route:'route'}),location:'hill'};

import {withAdvancedCovenant} from './covenant-advanced.mjs';
const transform=p('transform-spirit','pact2'),integrate=p('integrate-spirit','pact2');
const network=k=>t(k,{subject:'chorus'}),permit=t('authorize-network',{subject:'chorus',target:'chorusUse'});
function cosmic(){const s=ext();s.actors.fire={location:'grove',mana:100000,knowledge:['fact-fire','fact-pact3','fact-chorus'],living:{health:{hp:100,maxHp:100,injuries:[]}}};
 s.world.entities.fire={kind:'spirit',links:[{kind:'actor',id:'fire'}]};s.world.entities.pact3={kind:'covenant'};s.world.entities.chorus={kind:'covenant'};
 s.world.facts['fact-fire']={entityId:'fire',kind:'fact'};s.world.facts['fact-pact3']={entityId:'pact3',kind:'fact'};s.world.facts['fact-chorus']={entityId:'chorus',kind:'fact'};
 s.actors.a.knowledge.push('fact-fire','fact-pact3','fact-chorus');s.actors.spirit.knowledge.push('fact-chorus');
 registerCovenant(s,{covenantEnroll:{fire:{law:'cv',talent:{group:'fire',disciplines:['covenant'],profile:'F'}}},spirits:{fire:{fact:'fact-fire',axis:2,nature:'fire'}},covenantPacts:{pact3:{law:'cv',initiator:a,spirit:'fire',fact:'fact-pact3',duration:3600,terms:{initiator:2,spirit:2}}},covenantNetworks:{chorus:{law:'cv',owner:a,pacts:['pact2','pact3'],fact:'fact-chorus',location:'grove'}}});
 s.targets.chorusUse={...use2,context:{...use2.context},covenantUse:{law:'cv',network:'chorus',mode:'network'}};s.targets.fireUse={...use2,context:{...use2.context},covenantUse:{law:'cv',pact:'pact3'}};validateCovenant(s);return s;}
function readyX(s){readyIX(s);act(s,embody,b);refill(s,b);act(s,auth('embodiment'),b);act(s,embodiment);learn(s,'transformation');refill(s);refill(s,b);return s;}
function readyXI(s){readyX(s);act(s,transform,b);act(s,integrate);learn(s,'network');refill(s);refill(s,b);act(s,p('perceive-spirit','fire'),'fire');refill(s,'fire');act(s,p('offer-attunement',a),'fire');act(s,p('accept-attunement','fire'));act(s,p('offer-pact','pact3'));act(s,p('accept-pact','pact3'),'fire');act(s,p('seal-pact','pact3'));act(s,p('contribute-resonance','pact3'),'fire');act(s,p('contribute-resonance','pact3'));act(s,s.targets.fireUse);refill(s);refill(s,b);refill(s,'fire');return s;}
function readyXII(s){readyXI(s);act(s,network('join-network'),b);act(s,network('join-network'),'fire');act(s,network('form-network'));learn(s,'integration');refill(s);refill(s,b);refill(s,'fire');return s;}
const state=s=>s.covenantNetworks.chorus.state;

import {withApexCovenant,validateCovenantFields,covenantField} from './covenant-apex.mjs';
import {registerWorldScopes,scopeLeaves,validateWorldScopes} from './world-scope.mjs';
const fieldAction=(kind,subject)=>t(kind,{network:'chorus',subject,seconds:12});
const region=fieldAction('assert-spirit-domain','r1'),world=fieldAction('manifest-world-covenant','w1'),realm=fieldAction('manifest-realm-covenant','realm'),unmake=fieldAction('unmake-resonance','realm'),unmakeWorld=fieldAction('unmake-resonance','w1');
const permitA=target=>t('authorize-sovereignty',{network:'chorus',target});
function universe(){const s=cosmic(),worldScopes={},biospheres={};
 for(const [id,kind,parent,locations] of [['realm','realm'],['w1','world','realm'],['w2','world','realm'],['r1','region','w1',['grove']],['r2','region','w1',['hill']],['r3','region','w2',['far']]]){
 const fact='fact-'+id;s.world.entities[id]={kind};s.world.facts[fact]={entityId:id,kind:'fact'};worldScopes[id]={kind,fact,resistance:0,...(parent?{parent}:{}),...(locations?{locations}:{})};if(kind==='region')biospheres[id]={capacity:1000000000000,populations:{}};for(const actor of Object.values(s.actors))actor.knowledge.push(fact);}
 registerWorldScopes(s,{worldScopes,biospheres});Object.assign(s.targets,{region,world,realm,unmake,unmakeWorld});validateCovenant(s);return s;}
function readyXIII(s){readyXII(s);act(s,permit,b);act(s,permit,'fire');act(s,s.targets.chorusUse);learn(s,'sovereignty');refill(s);refill(s,b);refill(s,'fire');return s;}
function approve(s,key){refill(s,b);refill(s,'fire');act(s,permitA(key),b);act(s,permitA(key),'fire');}
function readyXIV(s){readyXIII(s);approve(s,'region');act(s,region);learn(s,'world-manifestation');refill(s);return s;}
function readyXV(s){readyXIV(s);approve(s,'world');act(s,world);open(s,'sovereignty');learn(s,'realm-manifestation');refill(s);return s;}
function full(s){readyXV(s);approve(s,'realm');act(s,realm);refill(s);return s;}

import {withCovenantIdentity,covenantHeritage,covenantAptitudes,covenantGift,covenantAuthorityResistance} from './covenant-identity.mjs';
import {validateDevelopment} from './living-actor.mjs';
import {registerInheritance,validateInheritance,populationWeights} from './inheritance.mjs';
import {registerSupremeBirths,validateSupremeBirths} from './supreme-birth.mjs';
const eye='eyes-of-the-primordial-spirit',heart='eternal-harmonic-heart',throne='throne-of-ten-thousand-spirits',element='primordial-elemental-covenant-bloodline',worldbound='worldbound-covenant-soul';
function heritage(s,...ids){const h=covenantHeritage();registerInheritance(s,{inheritanceCatalog:h.inheritanceCatalog});registerSupremeBirths(s,{supremeInheritances:h.supremeInheritances});const d=s.actors.a.living.development;for(const k of ids){const x=h.inheritanceCatalog[k];if(!d.ancestry.lineages.includes(x.lineage))d.ancestry.lineages.push(x.lineage);d.constitutions.push({id:k,nativeLaw:x.nativeLaw,origin:'inherited',lineage:x.lineage,expression:'dormant'});}validateInheritance(s);validateCovenant(s);return s;}
const awaken=k=>t('awaken-covenant-trait',{subject:k}),evolve=(k,stage)=>t('evolve-covenant-trait',{subject:k,stage});
function wake(s,k){refill(s);act(s,awaken(k));}
function evolveBoth(s,k){refill(s);act(s,evolve(k,1));refill(s);act(s,evolve(k,2));refill(s);}

import {withCovenantInfrastructure,retainCovenantSpirit,disembodiedCovenantAction,validateCovenantInfrastructure} from './covenant-infrastructure.mjs';
import {recordDeath,validateLifecycles,lifecycleView} from './lifecycle.mjs';
const anchor=t('anchor-spirit'),release=t('release-spirit-anchor'),echo=t('echo-message',{subject:a,fact:'fact-last-message'}),receive=p('receive-echo',b);
function transformed(){const s=universe();readyXI(s);refill(s,b);s.world.facts['fact-last-message']={entityId:'spirit',kind:'fact'};s.actors.spirit.knowledge.push('fact-last-message');s.actors.spirit.agency.shareable.push('fact-last-message');s.revision=1;s.lifecycles={spirit:{ageSeconds:100,registeredAt:0}};s.targets.fatal={location:'grove',progress:0,physical:{onFailure:{damage:100,fatal:true}}};return s;}
function die(s,survivingSoul=null){s.actors.spirit.living.health.hp=0;s.revision++;const death=recordDeath(s,b,'fatal',{fatal:true,hp:0});const result=retainCovenantSpirit(s,b,death,survivingSoul);validateLifecycles(s);validateCovenant(s);return result;}
function anchored(){const s=transformed();act(s,anchor,b);refill(s,b);return s;}
const site=p('commission-covenant-site','hall'),offer=p('offer-spirit-service','service'),accept=p('accept-spirit-service','service'),cancel=p('cancel-spirit-service','service'),perform=p('perform-spirit-service','service');
function institution(){const s=universe();readyXII(s);s.organisations={guild:{roles:{manager:{permissions:['treasury']},worker:{permissions:[]}},members:{a:{role:'manager'}}}};s.economy={balances:{guild:100,spirit:10,a:0}};for(const k of ['hall','service']){s.world.entities[k]={kind:'structure'};s.world.facts['fact-'+k]={kind:'fact',entityId:k};s.actors.a.knowledge.push('fact-'+k);s.actors.spirit.knowledge.push('fact-'+k);}registerCovenant(s,{covenantSites:{hall:{law:'cv',organisation:'guild',location:'grove',fact:'fact-hall'}},covenantServices:{service:{site:'hall',spirit:b,recipient:a,fact:'fact-service',amount:4,fee:15}}});validateCovenant(s);return s;}
function commissioned(){const s=institution();act(s,site);return s;}
function agreed(){const s=commissioned();act(s,offer);act(s,accept,b);return s;}
test('continuity is opt-in; anchor requires actual transformed spirit and lifecycle, paid failure creates nothing',()=>{const s=transformed();assert.throws(()=>withCovenantInfrastructure(s.covenantLaws.cv),/builder/);assert.equal(plan(s,anchor).reason,'covenant-capability');const before=m(s,b).cru;act(s,anchor,b,false);assert.equal(m(s,b).cru,before-16);assert.equal(s.covenantContinuity,undefined);refill(s,b);act(s,anchor,b);assert.equal(s.covenantContinuity.spirit.location,'grove');assert.equal(plan(s,anchor,b).reason,'covenant-capability');});
test('actual fatal lifecycle remains final; existing Soul survival takes precedence and wrong location cannot retain',()=>{const s=anchored(),o=anchored();assert.equal(die(s,{location:'grove'}),null);assert.equal(s.covenantContinuity.spirit.survival,undefined);o.actors.spirit.location='hill';assert.equal(die(o),null);assert.equal(o.covenantContinuity.spirit.survival,undefined);const z=anchored();assert.deepEqual(die(z),{location:'grove',remaining:3});assert.equal(lifecycleView(z,b).lifecycle.status,'deceased');assert.equal(z.actors.spirit.living.health.hp,0);assert.equal(Object.keys(z.actors).length,3);});
test('retained spirit cannot perform physical or ordinary Covenant actions; only owner can echo known shareable fact',()=>{const s=anchored();die(s);assert.equal(disembodiedCovenantAction(s,{intent:'cultivate-covenant',actorId:b},echo),true);assert.equal(disembodiedCovenantAction(s,{intent:'move',actorId:b},echo),false);assert.equal(plan(s,t('resonate',{amount:1}),b).reason,'covenant-capability');assert.equal(plan(s,perform,b).reason,'covenant-capability');assert.equal(plan(s,{...echo,covenant:{...echo.covenant,fact:'fact-private'}},b).reason,'covenant-capability');assert.equal(plan(s,echo).reason,'covenant-capability');});
test('echo failure spends actual CRU and one continuity response; successful echo requires recipient reception',()=>{const s=anchored();die(s);assert.equal(s.actors.a.knowledge.includes('fact-song'),true);const before=m(s,b).cru;act(s,echo,b,false);assert.equal(m(s,b).cru,before-2);assert.equal(s.covenantContinuity.spirit.survival.remaining,2);assert.equal(s.covenantEchoes,undefined);act(s,echo,b);assert.equal(s.actors.a.knowledge.includes('fact-last-message'),false);assert.equal(v(s).echo.spirit,b);assert.equal(v(s).echo.fact,undefined);act(s,receive);assert.ok(s.actors.a.knowledge.includes('fact-last-message'));assert.equal(s.covenantEchoes.a,undefined);act(s,echo,b);assert.equal(v(s,b).continuity.active,false);assert.equal(plan(s,echo,b).reason,'covenant-capability');});
test('continuity release and expired echo do not restore health or duplicate actors',()=>{const s=anchored();die(s);act(s,echo,b);act(s,release,b);assert.equal(v(s,b).continuity.active,false);s.time=s.covenantEchoes.a.until;assert.equal(plan(s,receive).reason,'covenant-capability');assert.equal(s.actors.spirit.living.health.hp,0);validateLifecycles(s);});
test('institutional site requires treasury authority and paid earned commissioning',()=>{const s=institution();s.organisations.guild.members.a.role='worker';assert.equal(plan(s,site).reason,'covenant-capability');s.organisations.guild.members.a.role='manager';const before=m(s).cru;act(s,site,a,false);assert.equal(m(s).cru,before-20);assert.equal(s.covenantSites.hall.commissioned,undefined);refill(s);act(s,site);assert.equal(s.covenantSites.hall.commissioned,true);assert.equal(plan(s,site).reason,'covenant-capability');});
test('service requires separate known offer and acceptance; successful delivery transfers actual charge and coins',()=>{const s=commissioned();assert.equal(plan(s,perform,b).reason,'covenant-capability');act(s,offer);assert.equal(plan(s,accept).reason,'covenant-capability');act(s,accept,b);const x=m(s).cru,y=m(s,b).cru;const r=act(s,perform,b);assert.equal(m(s).cru,x+4);assert.equal(m(s,b).cru,y-6);assert.equal(s.economy.balances.guild,85);assert.equal(s.economy.balances.spirit,25);assert.equal(s.economy.balances.a,0);assert.equal(r.service.amount,4);assert.equal(s.covenantServices.service.state.status,'completed');assert.equal(plan(s,perform,b).reason,'covenant-capability');});
test('failed service pays spirit cost but neither transfers charge nor treasury payment',()=>{const s=agreed(),x=m(s).cru,y=m(s,b).cru;act(s,perform,b,false);assert.equal(m(s).cru,x);assert.equal(m(s,b).cru,y-6);assert.equal(s.economy.balances.guild,100);assert.equal(s.economy.balances.spirit,10);assert.equal(s.covenantServices.service.state.status,'accepted');});
test('service checks ongoing authority, actual reserve room, treasury and credentials at delivery',()=>{const s=agreed();s.organisations.guild.members.a.role='worker';assert.equal(plan(s,perform,b).reason,'covenant-capability');s.organisations.guild.members.a.role='manager';s.organisations.guild.roles.manager.credential={profession:'missing',qualification:'master'};assert.equal(plan(s,perform,b).reason,'covenant-capability');delete s.organisations.guild.roles.manager.credential;s.economy.balances.guild=0;assert.equal(plan(s,perform,b).reason,'covenant-capability');s.economy.balances.guild=100;refill(s);assert.equal(plan(s,perform,b).reason,'covenant-capability');});
test('either participant may cancel, expiry cannot pay or silently renew',()=>{const s=agreed();act(s,cancel,b);assert.equal(s.covenantServices.service.state.status,'cancelled');assert.equal(plan(s,perform,b).reason,'covenant-capability');const o=agreed();o.time=o.covenantServices.service.state.until;assert.equal(plan(o,perform,b).reason,'covenant-capability');act(o,cancel);assert.equal(o.covenantServices.service.state.status,'expired');assert.equal(o.economy.balances.guild,100);});
test('registry rejects seeded service state and forged continuity revision',()=>{const s=commissioned();assert.throws(()=>registerCovenant(s,{covenantServices:{other:{...s.covenantServices.service,state:{status:'completed',until:1}}}}),/registration/);const o=anchored();die(o);o.covenantContinuity.spirit.survival.revision++;assert.throws(()=>validateCovenantInfrastructure(o),/invalid spiritual continuity/);});

test('divine succession disables further echoes and a fake death cannot create continuity',()=>{const s=anchored();assert.equal(retainCovenantSpirit(s,b,{revision:2},null),null);die(s);s.divinities={ascended:{mortal:b}};assert.equal(disembodiedCovenantAction(s,{intent:'cultivate-covenant',actorId:b},echo),false);assert.equal(plan(s,echo,b).reason,'covenant-capability');assert.equal(v(s,b).continuity.active,false);});
test('service cannot deliver at a remote site or spend money after either actor dies',()=>{const s=agreed();s.actors.a.location='hill';s.actors.spirit.location='hill';assert.equal(plan(s,perform,b).reason,'covenant-capability');s.actors.a.location='grove';s.actors.spirit.location='grove';s.actors.a.living.health.hp=0;assert.equal(plan(s,perform,b).reason,'covenant-capability');assert.equal(s.economy.balances.guild,100);});
