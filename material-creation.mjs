// Sparse material properties and component-driven personal creations.
// The goods ledger remains the sole owner of physical items.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(v,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
const only=(x,keys)=>rec(x)&&Object.keys(x).every(k=>keys.includes(k));
const label=x=>typeof x==='string'&&x.trim().length>0;
const properties=x=>rec(x)&&Object.entries(x).every(([k,v])=>id(k)&&int(v));
export function validateMaterial(s,item){
 const m=item.material;
 if(m===undefined)return;
 if(!only(m,['grade','rarity','purity','condition','origin','properties','traits','form'])||!int(m.grade,1)||!label(m.rarity)||!int(m.purity,1,100)||!int(m.condition,1,100)||!label(m.origin)||!label(m.form)||!properties(m.properties)||!Array.isArray(m.traits)||!m.traits.every(label)||new Set(m.traits).size!==m.traits.length)throw Error('invalid material profile');
}
export function validateCreation(s,r){
 const d=r.creation;if(d===undefined)return;
 const profession=s.economy?.professions[d?.profession],out=Object.entries(r.outputs);
 if(!only(d,['profession','skills','properties','knowledge','challenge'])||!profession||!Array.isArray(d.skills)||!d.skills.length||new Set(d.skills).size!==d.skills.length||!d.skills.every(k=>profession.skills.includes(k))||!int(d.challenge,1,100)||d.knowledge!==undefined&&(!Array.isArray(d.knowledge)||!d.knowledge.every(k=>id(k)&&own(s.world?.facts,k)))||!rec(d.properties)||!Object.keys(d.properties).length||out.length!==1||out[0][1]!==1||s.goods.items[out[0][0]].creationRecord||Object.keys(r.failure).some(k=>s.goods.items[k].creationRecord))throw Error('invalid creation design');
 for(const [prop,sources] of Object.entries(d.properties)){
  if(!id(prop)||!Array.isArray(sources)||!sources.length||new Set(sources).size!==sources.length||sources.some(k=>!own(r.inputs,k)||!own(s.goods.items[k].material?.properties,prop)))throw Error('invalid creation property sources');
 }
}
export function validateCreatedItem(s,k,item){
 const x=item.creationRecord;if(x===undefined)return;
 if(!only(x,['design','maker','revision','quality','properties','components','grade'])||!own(s.actors,x.maker)||!own(s.goods.recipes,x.design)||!int(x.revision,1,s.revision)||k!==`crafted-${x.revision}`||!int(x.quality,1,100)||!int(x.grade,1)||!properties(x.properties)||!rec(x.components))throw Error('invalid crafted item');
 const r=s.goods.recipes[x.design],d=r.creation;
 if(!d||JSON.stringify(x.components)!==JSON.stringify(r.inputs)||Object.keys(x.properties).length!==Object.keys(d.properties).length||Object.keys(x.properties).some(p=>!own(d.properties,p))||item.kind!==s.goods.items[Object.keys(r.outputs)[0]].kind)throw Error('invalid crafted item provenance');
 let count=0;for(const stock of Object.values(s.goods.stocks)){count+=stock[k]??0;if(count>1)throw Error('duplicate crafted item');}
}
export function prepareCreation(s,a,recipe){
 const r=s.goods.recipes[recipe],d=r.creation;if(!d)return null;
 const actor=s.actors[a],career=actor.career?.[d.profession],mastery=career?.mastery??{};
 if(d.knowledge?.some(k=>!actor.knowledge.includes(k))||d.skills.some(k=>!career?.skills.includes(k)))return {reason:'professional-capability'};
 if(!Number.isSafeInteger(s.revision+1)||own(s.goods.items,`crafted-${s.revision+1}`))return {reason:'creation-identity'};
 const competency=Math.floor(d.skills.reduce((sum,k)=>sum+(mastery[k]??10),0)/d.skills.length);
 // Challenge is technique complexity, not an elapsed-time requirement.
 // Ordinary generic attribute and proficiency still contribute to the roll.
 const adjustment=Math.floor((competency-d.challenge)/10);
 return {recipe,competency,adjustment};
}
export function finishCreation(s,a,plan,total,dc,modifier){
 const r=s.goods.recipes[plan.recipe],d=r.creation,template=s.goods.items[Object.keys(r.outputs)[0]];
 const margin=Math.max(0,(total??(modifier+1))-dc);
 const quality=Math.min(100,Math.max(1,50+Math.floor(plan.competency/2)+Math.min(20,margin)-Math.floor(d.challenge/4)));
 const derived={};
 // A design identifies the components that actually bear each property.
 // The weakest selected component limits a shared path; unrelated parts do not.
 for(const [prop,sources] of Object.entries(d.properties)){
  const effective=sources.map(k=>{const m=s.goods.items[k].material;return BigInt(m.properties[prop])*BigInt(m.purity)*BigInt(m.condition)/10000n;});
  const base=effective.reduce((a,b)=>a<b?a:b);
  derived[prop]=Number(base*BigInt(quality)/100n);
 }
 const ceiling=Math.max(1,...Object.keys(r.inputs).map(k=>s.goods.items[k].material?.grade??1));
 // A high-grade constituent does not guarantee a high-grade finished item.
 const grade=Math.max(1,Number(BigInt(ceiling)*BigInt(quality)/100n));
 const key=`crafted-${s.revision}`;
 const creationRecord={design:plan.recipe,maker:a,revision:s.revision,quality,properties:derived,components:{...r.inputs},grade};
 s.goods.items[key]={name:template.name,kind:template.kind,creationRecord};
 const career=s.actors[a].career[d.profession],mastery=career.mastery??={},growth={};
 // Repetition below attained competence does not award further mastery.
 for(const k of d.skills){const before=mastery[k]??10,after=Math.min(100,before+(d.challenge>before?Math.min(3,d.challenge-before):0));if(after>before){mastery[k]=after;growth[k]={before,after};}}
 return {key,record:creationRecord,growth};
}
