// A contest occurs only between real prepared applications. No universal rank,
// passive aura, new resource, borrowed authority, or separate roll is introduced.
const positive=x=>Number.isSafeInteger(x)&&x>0;
// These are native application forms, not a ladder of equivalent ranks.
// The original planners establish permission, ownership, scope and payment.
export function authorityForm(t,system){
 if(system==='martial'&&t.martialIntentUse)return 'martial-intent';
 if(system==='arcane'&&['domain','world','astral','personal'].includes(t.arcaneUse?.manifestation))return 'arcane-'+t.arcaneUse.manifestation;
 if(system==='soul'&&['domain','world','primordial'].includes(t.soulAccess?.form))return 'soul-'+t.soulAccess.form;
 if(system==='runic'&&t.runicUse?.authority)return 'runic-authority';
 if(system==='dimensional'&&t.dimensionalUse?.authority)return 'spatial-authority';
 if(system==='mysticism'&&['domain','incarnation','sovereign','sanctum','concord','theophany'].includes(t.mysticismUse?.mode))return 'sacred-'+t.mysticismUse.mode;
 if(system==='godhood'&&['authority','jurisdiction','personal-law'].includes(t.godhoodUse?.mode))return 'divine-'+t.godhoodUse.mode;
 return null;
}
// Attacker pressure compares the single paid output (or its allocated area
// share) with the already established counter capacity. A larger reserve
// alone provides no pressure. An ordinary attack cannot exert authority.
// The effect is capped at 12 DC points and never changes the funded guard.
export function authorityContest(t,offense,refined,damage,guard,guardTarget){
 if(!guard?.reinforced||guard.against!==t.combat.damageKind||!positive(guard.capacity)||!positive(damage))return null;
 const attacking=refined&&offense?authorityForm(t,offense.system):null;
 const defending=guardTarget?authorityForm(guardTarget,guard.system):null;
 if(!attacking&&!defending)return null;
 const d=BigInt(damage),c=BigInt(guard.capacity);
 const pressure=(strong,weak)=>Number([12n,4n*(strong-weak)/weak].reduce((a,b)=>a<b?a:b));
 let adjustment=0,outcome='contested';
 if(c>d&&defending){adjustment=pressure(c,d);if(adjustment)outcome='suppressed';}
 if(d>c&&attacking){adjustment=-pressure(d,c);if(adjustment)outcome='penetrated';}
 // Report only forms actually manifested during this encounter, not the
 // opposing actor's private state, numerical DC or theoretical reserve.
 return {adjustment,report:{outcome,...(attacking?{attacking}:{}),...(defending?{defending}:{})}};
}
