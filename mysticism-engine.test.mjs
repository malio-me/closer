import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fixture,resolve,validate,view,worldView} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {candidateMysticismLaw,withMiddleMysticism} from './mysticism.mjs';
import {decode} from './cloud-adapter.mjs';
const t=(kind,extra={},location='yard')=>({location,progress:0,mysticism:{law:'my',kind,seconds:3,dc:1,...(kind==='assess'?{}:{site:'shrine'}),...extra}});
const q=(s,intent,targetId,actorId='a')=>({requestId:actorId+'-'+s.revision+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId});
const gm=(s,intent,inputs)=>resolve(s,{requestId:'gm-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,inputs},'gm');
function commit(r){assert.equal(r.result.status,'committed',JSON.stringify(r.result));return r.state;}
function setup(middle=false){
 let s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Mortal');s.actors.a.attribute=50;s.actors.a.mana=1000;
 const god={controller:'world',location:'firmament',mana:0,attribute:50,proficiency:0,knowledge:['fact-shrine'],living:{...ordinaryHuman('Patron'),origin:'divine'},agency:{personality:{ambition:50,diligence:50,caution:20,compassion:50,sociability:20},relationships:{},goals:[{id:'answer',targetId:'answer',intent:'cultivate-mysticism',motive:'duty',priority:50,repeat:true,done:false}],memory:[],consents:[],shareable:['fact-shrine'],carePolicy:'open'}};
 const b={...structuredClone(god),location:'yard',knowledge:[],living:ordinaryHuman('Recipient'),agency:{...structuredClone(god.agency),shareable:[],goals:[{id:'accept',targetId:'accept',intent:'cultivate-mysticism',motive:'aid',priority:50,repeat:true,done:false}]}};
 const ctx=(actorId)=>({location:'yard',progress:0,context:{actorId,description:'A blessed attempt at a registered task',dc:1,cost:2,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},mysticismUse:{law:'my',site:'shrine'}});
 s=commit(gm(s,'gm-register',{actors:{god,b},divinities:{god:{origin:'traditional'}},entities:{shrine:{kind:'site',name:'Shrine',summary:'Established sanctuary',links:[{kind:'actor',id:'god'}]}},facts:{'fact-shrine':{entityId:'shrine',text:'The shrine belongs to this patron.',kind:'fact',discovery:'narrative'}},mysticismLaws:{my:middle?withMiddleMysticism(candidateMysticismLaw()):candidateMysticismLaw()},mysticismSites:{shrine:{law:'my',patron:'god',location:'yard',fact:'fact-shrine'}},mysticismEnroll:{a:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile:'F'}}},targets:{petition:t('petition',{purpose:'communion'}),answer:t('answer',{subject:'a'},'firmament'),commune:t('commune'),consecrate:t('consecrate'),prepare:t('prepare-rite',{amount:3}),petitionBless:t('petition',{purpose:'benediction'}),bless:t('benediction'),petitionOther:t('petition',{purpose:'intercession',beneficiary:'b'}),offer:t('offer-intercession'),accept:t('accept-intercession'),use:ctx('a'),useOther:ctx('b'),...(middle?{petitionVessel:t('petition',{purpose:'vessel'}),vessel:t('form-vessel'),petitionManifest:t('petition',{purpose:'manifestation'}),manifest:t('manifest'),petitionLegate:t('petition',{purpose:'legate',mission:'mission'}),mission:{...ctx('a'),mysticismUse:{law:'my',site:'shrine',mode:'legate'}},petitionSanctify:t('petition',{purpose:'sanctification'}),sanctify:t('sanctify'),sanctified:{...ctx('a'),mysticismUse:{law:'my',site:'shrine',mode:'sanctified'}}}:{})}}));
 return commit(gm(s,'gm-reveal',{actorId:'a',facts:['fact-shrine']}));
}
const player=(s,target,intent='cultivate-mysticism')=>resolve(s,q(s,intent,target),'player');
const step=(s,target)=>commit(player(s,target));
const turn=(s,actorId='god')=>commit(resolve(s,q(s,'npc-turn',actorId,actorId),'world'));
function ready(middle=false){let s=step(setup(middle),'petition');s=turn(s);s=step(s,'commune');return step(s,'consecrate');}
function blessed(middle=false){let s=ready(middle);for(let i=0;i<4;i++)s=step(s,'prepare');s=step(s,'petitionBless');s=turn(s);return step(s,'bless');}
test('GM registration and separately owned patron turn share revision, chronology, exact-once replay and persistence',()=>{
 let s=setup();assert.equal(player(s,'commune').result.reason,'mysticism-capability');assert.equal(player(s,'petition','practice').result.reason,'unsupported');
 const request=q(s,'cultivate-mysticism','petition'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed');assert.equal(r.state.time,s.time+3);assert.equal(r.state.actors.a.mana,s.actors.a.mana-2);assert.deepEqual(resolve(r.state,request,'player'),r);
 s=r.state;assert.equal(view(s,'god','world').mysticismPetitions[0].petitioner,'a');assert.equal(view(s,'b','world').mysticismPetitions,undefined);assert.equal(resolve(s,q(s,'npc-turn','god','god'),'player').result.reason,'unauthorized');s=turn(s);s=step(s,'commune');assert.equal(view(s,'a','player').mysticism.consecration.number,1);assert.equal(view(s,'god','world').divine.dp,0);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);validate(s);
});
test('paid benediction is consumed through ordinary contextual resolution and intercession requires recipient NPC turn',()=>{
 let s=blessed();assert.equal(view(s,'a','player').mysticism.consecration.number,3);const r=player(s,'use','attempt');assert.equal(r.result.status,'committed');assert.equal(r.result.mysticism.kind,'use-blessing');assert.equal(r.result.mysticism.modifier,2);assert.equal(r.state.actors.a.mana,s.actors.a.mana-2);assert.equal(r.state.mysticismBlessings.a.status,'spent');s=r.state;s=step(s,'petitionOther');s=turn(s);s=step(s,'offer');assert.equal(view(s,'a','player').mysticism.consecration.number,3);assert.equal(view(s,'b','world').mysticBlessing.status,'offered');s=turn(s,'b');assert.equal(view(s,'a','player').mysticism.consecration.number,4);assert.equal(view(s,'b','world').mysticBlessing.status,'ready');assert.equal(worldView(s,'player','a').mysticismBlessings,undefined);assert.equal(worldView(s,'gm').mysticismBlessings.b.status,'ready');validate(s);
});
test('middle Consecrations resolve through the shared transaction, exact mission, finite contextual support and persistence',()=>{
 let s=blessed(true);s=step(s,'petitionOther');s=turn(s);s=step(s,'offer');s=turn(s,'b');assert.equal(view(s,'a','player').mysticism.consecration.number,4);
 const charge=()=>{while(s.mysticism.a.charge<12)s=step(s,'prepare');};
 const rite=(petition,target)=>{charge();s=step(s,petition);s=turn(s);s=step(s,target);};
 rite('petitionVessel','vessel');assert.equal(view(s,'a','player').mysticism.consecration.number,5);rite('petitionManifest','manifest');assert.equal(view(s,'a','player').mysticism.consecration.number,6);
 assert.equal(player(s,'mission','attempt').result.reason,'mysticism-capability');s=step(s,'petitionLegate');s=turn(s);
 const request=q(s,'attempt','mission'),r=resolve(s,request,'player');assert.equal(r.result.status,'committed');assert.equal(r.result.mysticism.kind,'use-legate');assert.equal(r.result.mysticism.modifier,5);assert.equal(r.state.targets.mission.context.uses,0);assert.equal(r.state.mysticism.a.manifestation.remaining,2);assert.deepEqual(resolve(r.state,request,'player'),r);s=r.state;assert.equal(view(s,'a','player').mysticism.consecration.number,7);
 rite('petitionSanctify','sanctify');assert.equal(view(s,'a','player').mysticism.consecration.number,8);const o=player(s,'sanctified','attempt');assert.equal(o.result.status,'committed');assert.equal(o.result.mysticism.modifier,3);assert.equal(o.state.mysticism.a.sanctification.remaining,3);assert.equal(o.state.actors.a.mana,s.actors.a.mana-2);assert.equal(o.state.actors.god.mana,0);assert.equal(o.state.divinities.god.dp,0);assert.deepEqual(decode(JSON.stringify(o.state),o.state.campaignId),o.state);validate(o.state);
});
