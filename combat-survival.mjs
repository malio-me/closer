// A prepared opening offers a narrow opportunity to pierce integrated anatomy.
// The action must be a real, refined native strike with increased investment.
// Never reduce a paid ward, guard, cover, health capacity or cultivation proof.
export function tacticalBreach(t,refined,group,opening){
 const investment=t.combat?.investment??1;
 if(t.combat?.kind!=='strike'||!refined||investment<2||!Number.isSafeInteger(investment))return null;
 const opportunity=group?.opening?'coordinated-opening':opening?'exertion-opening':null;
 if(!opportunity)return null;
 return {opportunity,percent:Math.min(35,15+10*(investment-2))};
}
export function breachResistance(resistance,damage,breach){
 if(!breach||!Number.isSafeInteger(breach.percent)||breach.percent<15||breach.percent>35)return 0;
 // Cap the bypass by delivered energy as well as the defender's resistance.
 // Insignificant attacks cannot pierce overwhelmingly superior anatomy.
 return Number([BigInt(resistance)*BigInt(breach.percent)/100n,BigInt(damage)/4n].reduce((a,b)=>a<b?a:b));
}
// Matched support helps resist pressure, but cannot create an authority or
// convert an opposing field into offensive dominance. Ordinary cover still
// has its original physical absorption, and is spent by the existing owner.
export function supportedPressure(pressure,group){
 if(pressure>0&&group?.opening)return {adjustment:Math.max(0,pressure-2),support:'opening'};
 if(pressure<0&&group?.cover)return {adjustment:Math.min(0,pressure+2),support:'cover'};
 return {adjustment:pressure};
}
