// Reusable combat applications are not reusable quest proofs or permissions.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
export function recurringCombat(t){return t?.combat?.repeatable===true;}
export function validCombatRoutine(s,t){
 const c=t.combat;
 if(!own(c,'repeatable'))return true;
 if(c.repeatable!==true||t.context.uses!==1||t.context.successFacts.length||!['strike','area','guard','recover','battlefield'].includes(c.kind) )return false;
 // Only renewable permissions may recur. A permission-consuming native
 // resolver still has to acquire a new permission or prepaid charge each time.
 if(t.covenantUse&&!['cooperative','projection','embodiment','network'].includes(t.covenantUse.mode))return false;
 if(t.mysticismUse&&! [undefined,'manifestation','sanctified','domain','incarnation','sanctum','legate','mandate','sovereign','concord','theophany'].includes(t.mysticismUse.mode))return false;
 if(t.soulAccess&&(t.soulAccess.trait||!['projection','incarnation','split','domain','world'].includes(t.soulAccess.form)))return false;
 if(t.godhoodUse&&!['domain','anchor','authority','manifestation','delegated','kingdom','personal-law'].includes(t.godhoodUse.mode))return false;
 if(t.arcaneUse){const p=s.arcaneSpells[t.arcaneUse.spell];if(!p||p.sustained||t.arcaneUse.field||t.arcaneUse.manifestation||t.arcaneUse.origin)return false;}
 if(t.runicUse&&['network','array','construct','relay','authority'].some(k=>own(t.runicUse,k)))return false;
 if(t.dimensionalUse?.authority)return false;
 return true;
}
export function completedCombat(t,success=false){
 return !!t?.context&&t.context.uses===(recurringCombat(t)?1:0)&&(!success||(recurringCombat(t)?t.progress>=1:t.progress===1));
}
