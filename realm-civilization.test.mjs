import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {fixture,resolve,validate,view} from './engine.mjs';
import {realmAt,scopeTotals,scopeContains,realmAtlasView} from './world-scope.mjs';
import {prepareTravel} from './travel-law.mjs';
import {decode} from './cloud-adapter.mjs';
// Keep actual authored Glassreach integration, but isolate each trajectory
// with a fresh clone of the same genuinely generated opening state.
let opening;
const start=()=>structuredClone(opening??=createStartingWorld({campaignId:'realm-civilization',playerName:'Mira',region:'asteria'}));
const req=(s,intent,targetId,actorId='a')=>({requestId:'realm-'+s.revision+'-'+targetId,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId});
test('higher realm is an independent inhabited scope; atlas discovery does not grant traversal, ranks, or hidden facts',()=>{
 let s=start();validate(s);
 assert.equal(realmAt(s,'glassreach-basin'),'glassreach-realm');
 assert.equal(realmAt(s,'glassreach-haven'),'glassreach-realm');
 assert.ok(scopeContains(s,'glassreach-world','glassreach-ridge'));
 assert.deepEqual(scopeTotals(s,'glassreach-realm'),{capacity:120,population:60,species:{'species-glassreach-moss':60}});
 assert.equal(view(s,'a','player').knownRealms.some(x=>x.id==='glassreach-realm'),false);
 const q=req(s,'attempt','survey-glassreach-atlas'),v=resolve(s,q,'player');assert.equal(v.result.status,'committed',JSON.stringify(v.result));assert.equal(v.result.success,true);s=v.state;
 const known=view(s,'a','player').knownRealms.find(x=>x.id==='glassreach-realm');
 assert.deepEqual(known,{id:'glassreach-realm',name:'Glassreach Realm',stratum:'higher',category:'dense-matter',aether:'rich',fabric:'dense',local:false});
 assert.equal(s.actors.a.location,'asteria-capital');assert.equal(s.actors.a.knowledge.includes('fact-glassreach-rift-outward'),false);
 assert.equal(resolve(s,req(s,'move','road-glassreach-haven'),'player').result.status,'rejected');
 assert.deepEqual(resolve(s,q,'player').result,v.result);
 assert.deepEqual(view(decode(JSON.stringify(s),s.campaignId),'a','player').knownRealms,view(s,'a','player').knownRealms);
 const mutated=structuredClone(s);mutated.worldScopes['glassreach-world'].realmProfile=structuredClone(s.worldScopes['glassreach-realm'].realmProfile);assert.throws(()=>validate(mutated),/invalid cosmological realm profile/);
 const legacy=structuredClone(s);delete legacy.worldScopes['glassreach-realm'].realmProfile;validate(legacy);assert.equal(realmAtlasView(legacy,'a').some(x=>x.id==='glassreach-realm'),false);
});
test('higher realm inhabitants work through shared career, clock and finite market treasury; paths use actual anatomy, not cultivation labels',()=>{
 let s=start();const id='glassreach-surveyor',market='market-glassreach';
 s.time=Math.max(s.time,s.actors[id].agency.routine.nextAt);const before=s.economy.balances[market],cash=s.economy.balances[id],t=s.time;
 const q=req(s,'npc-turn',id,id),out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));s=out.state;
 assert.equal(out.result.npcAction.targetId,'glassreach-exchange-duty');assert.equal(s.economy.balances[market],before-1);assert.equal(s.economy.balances[id],cash+1);assert.equal(s.time,t+3600);
 assert.equal(realmAtlasView(s,id).find(x=>x.id==='glassreach-realm').local,true);
 assert.equal(prepareTravel(s.actors[id],s.targets['climb-glassreach-ridge']).reason,'racial-capability');
 assert.equal(prepareTravel(s.actors[id],s.targets['road-glassreach-ridge']).action.seconds,1800);
 assert.deepEqual(resolve(s,q,'world').result,out.result);validate(s);
});

test('new and hybrid environments register through the existing GM world owner, with durable identity and knowledge boundaries',()=>{
 let s=fixture('extensible-realms');s.world={gm:'gm',entities:{},facts:{}};
 const id='mirror-tide-realm',fact='fact-'+id;
 const inputs={entities:{[id]:{kind:'realm',name:'Mirror Tide',summary:'An unusual hybrid environment.',links:[]}},facts:{[fact]:{entityId:id,text:'Mirror Tide is an independently charted realm.',kind:'fact',discovery:'narrative'}},worldScopes:{[id]:{kind:'realm',fact,resistance:5,realmProfile:{stratum:'higher',category:'mirror-tide',categories:['elemental','inverted-gravity'],aether:'rich',fabric:'variable'}}}};
 const q={requestId:'register-mirror-tide',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs};
 const invalid=structuredClone(q);invalid.inputs.worldScopes[id].realmProfile.categories=['mirror-tide'];assert.equal(resolve(s,invalid,'gm').result.status,'rejected');
 assert.equal(resolve(s,q,'player').result.status,'rejected');
 const out=resolve(s,q,'gm');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;
 assert.deepEqual(resolve(s,q,'gm').result,out.result);assert.equal(realmAtlasView(s,'a').length,0);
 const reveal={requestId:'reveal-mirror-tide',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:[fact]}};
 const learned=resolve(s,reveal,'gm');assert.equal(learned.result.status,'committed',JSON.stringify(learned.result));s=learned.state;
 assert.deepEqual(realmAtlasView(s,'a')[0],{id,name:'Mirror Tide',stratum:'higher',category:'mirror-tide',categories:['elemental','inverted-gravity'],aether:'rich',fabric:'variable',local:false});
 const again=decode(JSON.stringify(s),s.campaignId);assert.deepEqual(realmAtlasView(again,'a'),realmAtlasView(s,'a'));assert.equal(again.time,0);
 for(const bad of ['__proto__','not a category','-bad']){const n=structuredClone(s);n.worldScopes[id].realmProfile.category=bad;assert.throws(()=>validate(n),/invalid cosmological realm profile/);}
});
