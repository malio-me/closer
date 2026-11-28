// Equipment is a reference to an actual individually manufactured stock item.
// No new item, power reserve or damage/health owner is introduced.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,min=1,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const channels=['kinetic','magical','spiritual'];
const systems=['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism','godhood'];
export function validEquipmentDesign(d,kind){
 const e=d.equipment;if(e===undefined)return true;
 if(d.process||!only(e,['slot','channel','system','property','divisor','precision'])||!channels.includes(e.channel)||!own(d.properties,e.property)||!int(e.divisor)||e.system!==undefined&&!systems.includes(e.system))return false;
 if(e.slot==='weapon')return kind==='weapon'&&(e.precision===undefined||only(e.precision,['property','divisor','maximum'])&&own(d.properties,e.precision.property)&&int(e.precision.divisor)&&int(e.precision.maximum,0,30));
 return e.slot==='armor'&&['armor','armour'].includes(kind)&&e.system===undefined&&e.precision===undefined;
}
function profile(s,item){
 const x=s.goods?.items[item]?.creationRecord,d=x&&s.goods.recipes[x.design]?.creation,e=d?.equipment;
 return e?{item,...e,capacity:Math.floor((x.properties[e.property]??0)/e.divisor),accuracy:e.precision?Math.min(e.precision.maximum,Math.floor((x.properties[e.precision.property]??0)/e.precision.divisor)):0}:null;
}
function active(s,a,slot){
 const item=s.goods?.equipment?.[a]?.[slot];return item&&(s.goods.stocks[a]?.[item]??0)>0?profile(s,item):null;
}
export function validateEquipment(s){
 const eq=s.goods?.equipment;if(eq===undefined)return;
 if(!rec(eq))throw Error('invalid equipment ledger');
 for(const [a,slots] of Object.entries(eq))if(!s.actors[a]?.living||!only(slots,['weapon','armor'])||!Object.keys(slots).length||Object.entries(slots).some(([slot,item])=>typeof item!=='string'||profile(s,item)?.slot!==slot||!(s.goods.stocks[a]?.[item]>0)))throw Error('invalid equipped item');
}
// Every committed action may transfer or consume stock, including non-goods
// native actions. Reconcile references after all such changes, without refunds.
export function reconcileEquipment(s){
 for(const [a,slots] of Object.entries(s.goods?.equipment??{})){
  for(const [slot,item] of Object.entries(slots))if(!(s.goods.stocks[a]?.[item]>0))delete slots[slot];
  if(!Object.keys(slots).length)delete s.goods.equipment[a];
 }
}
export function validEquipmentTarget(s,p){
 const e=profile(s,p.item);return !!e&&p.dc===0&&p.institution===undefined&&p.quantity===undefined&&p.vendor===undefined&&p.price===undefined&&p.recipe===undefined;
}
export function prepareEquipment(s,a,p){
 const e=profile(s,p.item),slots=s.goods.equipment?.[a]??{};
 if(!e||!(s.goods.stocks[a]?.[p.item]>0))return {reason:'equipment-unavailable'};
 if(p.kind==='equip'&&slots[e.slot]===p.item||p.kind==='unequip'&&slots[e.slot]!==p.item)return {reason:'equipment-state'};
 return {equipment:{item:p.item,slot:e.slot,kind:p.kind}};
}
export function applyEquipment(s,a,p){
 const eq=s.goods.equipment??={},slots=eq[a]??={};
 if(p.kind==='equip')slots[p.slot]=p.item;else delete slots[p.slot];
 if(!Object.keys(slots).length)delete eq[a];
 return {...p};
}
export function equipmentView(s,a){
 const eq=s.goods?.equipment?.[a];return eq?{equipment:Object.fromEntries(Object.keys(eq).map(slot=>{const p=active(s,a,slot);return [slot,{item:p.item,channel:p.channel,capacity:p.capacity,accuracy:p.accuracy,...(p.system?{system:p.system}:{})}];}))}:{};
}
export function weaponDelivery(s,a,t,offense){
 if(!t.combat.weapon)return null;
 const p=active(s,a,'weapon'),system=offense?.system;
 if(!p||p.channel!==t.combat.damageKind||(p.system??null)!==(system??null))return {reason:'equipment-capability'};
 // A native weapon shapes the output of a real, already authorised native
 // action. It cannot supply native output where none exists.
 const base=offense?.potentialDamage??t.combat.damage,bonus=system?Math.min(p.capacity,base):p.capacity;
 if(!Number.isSafeInteger(base+bonus))return {reason:'overflow'};
 return {item:p.item,bonus,precision:p.accuracy,damage:base+bonus};
}
export function armorDelivery(s,a,channel,damage){
 const p=active(s,a,'armor');
 if(!p||p.channel!==channel||!damage)return null;
 return {item:p.item,absorbed:Math.min(damage,p.capacity)};
}
