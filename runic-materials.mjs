// A native inscription may select actual measured material lots at a registered
// site. The Runic law still owns grammar, limits, charge and integrity.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const int=(v,min=1,max=1000)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
function effective(m,key){return own(m.properties,key)?BigInt(m.properties[key])*BigInt(m.purity)*BigInt(m.condition)/10000n:0n;}
function compatible(s,l,p,role,b){
 const limits=role==='substrate'?l.materials[p.material]:l.cores[p.core],keys=role==='substrate'?['tolerance','durability']:['capacity','throughput'];
 if(!limits||!only(b,['item','quantity','unit','properties'])||!id(b.item)||!int(b.quantity)||!id(b.unit)||!only(b.properties,keys)||!keys.every(k=>id(b.properties[k])))return false;
 const item=s.goods?.items[b.item],m=item?.material;
 if(!m||m.unit!==b.unit||!(role==='substrate'?item.kind==='material':['material','core'].includes(item.kind)))return false;
 // Material properties are intrinsic, but a contaminated or damaged lot has
 // less realised performance. Family support is explicit, not inferred from rarity.
 return keys.every(k=>effective(m,b.properties[k])>=BigInt(limits[k]))&&(role!=='substrate'||limits.families.every(k=>m.traits.includes('runic-family-'+k)));
}
export function validInscriptionMaterials(s,site){
 if(site.components===undefined)return true;
 const p=s.runicPatterns?.[site.pattern],l=s.runicLaws?.[p?.law],c=site.components;
 return !!l&&only(c,['substrate','core'])&&Object.keys(c).length>0&&Object.entries(c).every(([role,b])=>compatible(s,l,p,role,b));
}
export function inscriptionMaterials(s,site){
 const p=s.runicPatterns[site.pattern],c=site.components??{},entries=[c.substrate??{item:p.material,quantity:1},...(p.core?[c.core??{item:p.core,quantity:1}]:[])],counts={};
 for(const x of entries)counts[x.item]=(counts[x.item]??0)+x.quantity;
 return counts;
}
export function prepareInscriptionMaterials(s,a,site){
 const counts=inscriptionMaterials(s,site),stock=s.goods?.stocks[a];
 if(Object.entries(counts).some(([k,n])=>!(stock?.[k]>=n)))return null;
 return Object.entries(counts).flatMap(([k,n])=>Array(n).fill(k));
}
export function validInscriptionRecord(s,site,v){
 if(!site?.components)return !own(v,'components');
 const expected=inscriptionMaterials(s,site),actual=v.components;
 return rec(actual)&&Object.keys(actual).length===Object.keys(expected).length&&Object.entries(expected).every(([k,n])=>actual[k]===n);
}

export function validRepairMaterial(s,l,p,b){return compatible(s,l,p,'substrate',b);}
export function prepareRunicRepairMaterial(s,a,pattern,material){
 const b=material??{item:pattern.material,quantity:1};
 return s.goods?.stocks[a]?.[b.item]>=b.quantity?Array(b.quantity).fill(b.item):null;
}
