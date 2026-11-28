// One prepared defensive application. The native action pays for it at activation.
import {offensiveSystem,nativeOffense} from './combat-offense.mjs';
import {blessingCapacity} from './patronage.mjs';
import {refinedNative} from './native-combat-delivery.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),positive=x=>Number.isSafeInteger(x)&&x>0;
// Maximum interception fraction, by actual kind of incoming harm, rather than
// a shared rank comparison. Native delivery is bounded independently by capacity.
const affinities=Object.freeze({
 martial:{kinetic:65}, soul:{spiritual:70}, arcane:{magical:70},
 runic:{magical:65,kinetic:40}, dimensional:{kinetic:45,magical:65},
 transmutation:{kinetic:70}, covenant:{spiritual:65},
 mysticism:{magical:55,spiritual:65}, godhood:{kinetic:40,magical:75,spiritual:75},
 patronage:{kinetic:60,magical:60,spiritual:60}
});
const kinds=['kinetic','magical','spiritual'];
const asApplication=(t,channel)=>({...t,combat:{kind:'strike',scaling:'native',damage:1,damageKind:channel}});
export function counterDefinition(t){
 const c=t.combat;if(c?.kind!=='guard'||c.mode!=='counter'||!kinds.includes(c.against))return null;
 if(c.scaling==='patronage')return {system:'patronage',against:c.against};
 if(c.scaling!=='native')return null;
 for(const channel of kinds){const system=offensiveSystem(asApplication(t,channel));if(system&&own(affinities[system],c.against))return {system,against:c.against,channel};}
 return null;
}
export function prepareCounter(s,a,t,plans){
 const d=counterDefinition(t),bad={reason:'combat-counter-capability'};
 if(!d)return bad;
 let capacity,reinforced=false;
 if(d.system==='patronage'){
  const p=plans.patronageEffect;
  if(!['aegis','sovereign-aegis'].includes(p?.effect))return {reason:'patronage-blessing-required'};
  capacity=blessingCapacity(p);reinforced=p.effect==='sovereign-aegis';
 }else{
  // Use the same eligible, already prepared native application; never resolve
  // an extra roll, deal an attack or charge an additional cost.
  const power=nativeOffense(s,a,asApplication(t,d.channel),plans);
  if(power.reason)return power;
  capacity=Math.max(1,power.bonus);
  reinforced=!!refinedNative(s,a,asApplication(t,d.channel),d.system,plans);
 }
 return {system:d.system,against:d.against,capacity,...(reinforced?{reinforced:true}:{})};
}
export function validCounter(t,c){
 const d=counterDefinition(t);
 return !!d&&!!c&&(Object.keys(c).length===3&&!own(c,'reinforced')||Object.keys(c).length===4&&c.reinforced===true)&&c.system===d.system&&c.against===d.against&&positive(c.capacity);
}
export function counterAbsorption(c,damage,kind){
 if(!c||c.against!==kind)return 0;
 const fraction=affinities[c.system]?.[kind]??0;
 // A paid refined defence with overwhelming capacity may stop the whole
 // incoming application; otherwise maintain its native channel affinity.
 if(c.reinforced&&fraction&&damage){
  const d=BigInt(damage),cap=BigInt(c.capacity),base=BigInt(fraction),relative=cap*base/d;
  const percent=relative<=base?base:base+(100n-base)*(relative-base)/(200n-base);
  return Math.min(c.capacity,damage,Number(d*(percent>100n?100n:percent)/100n));
 }
 return Math.min(c.capacity,Number(BigInt(damage)*BigInt(fraction)/100n));
}
