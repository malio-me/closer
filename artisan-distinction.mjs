// Recognition is independent examination of a real finished creation.
// The shared career owns reputation; awards are evidence, not a second rank.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
export function validDistinction(d){
 const x=d.distinction;
 return x===undefined||!d.process&&only(x,['title','minimumQuality','minimumGrade','reputation'])&&typeof x.title==='string'&&x.title.trim().length>0&&int(x.minimumQuality,1,100)&&int(x.minimumGrade,1,Number.MAX_SAFE_INTEGER)&&int(x.reputation,1,100);
}
function eligible(s,item){
 const x=s.goods?.items[item]?.creationRecord,d=s.goods?.recipes[x?.design]?.creation,a=d?.distinction;
 return a&&x.quality>=a.minimumQuality&&x.grade>=a.minimumGrade?{x,d,a}:null;
}
function assessor(s,p){
 const c=p.certification,d=s.economy?.professions?.[c?.profession];
 return only(c,['profession','skill','minimumMastery','challenge'])&&!!d&&d.skills.includes(c.skill)&&int(c.minimumMastery,10,100)&&int(c.challenge,10,100);
}
export function validCertification(s,p){
 return !!eligible(s,p.item)&&assessor(s,p)&&p.dc>0&&!p.institution&&['vendor','quantity','price','recipe','order'].every(k=>!own(p,k));
}
export function validateDistinctions(s){
 const ledger=s.goods?.distinctions;if(ledger===undefined)return;
 if(!rec(ledger))throw Error('invalid artisan distinction');
 const seen=new Set();
 for(const [item,v] of Object.entries(ledger)){
  const e=eligible(s,item),p=s.targets[v?.target]?.goods;
  if(!e||!only(v,['target','assessor','revision'])||p?.kind!=='certify'||p.item!==item||!s.actors[v.assessor]?.living||v.assessor===e.x.maker||!int(v.revision,e.x.revision+1,s.revision))throw Error('invalid artisan distinction');
  const key=JSON.stringify([e.x.maker,e.x.design]);if(seen.has(key))throw Error('duplicate artisan distinction');seen.add(key);
 }
}
export function artisanAwards(s,a,profession){
 return Object.entries(s.goods?.distinctions??{}).flatMap(([item,v])=>{
  const e=eligible(s,item);
  return e&&e.x.maker===a&&e.d.profession===profession?[{item,design:e.x.design,title:e.a.title,quality:e.x.quality,grade:e.x.grade,revision:v.revision}]:[];
 });
}
export function prepareCertification(s,a,t){
 const p=t.goods,e=eligible(s,p.item),c=p.certification,actor=s.actors[a],career=actor.career?.[c.profession],mastery=career?.mastery?.[c.skill]??10;
 if(!e||e.x.maker===a||!(s.goods.stocks[a]?.[p.item]>0))return {reason:'certification-access'};
 if(!s.actors[e.x.maker]?.career?.[e.d.profession])return {reason:'certification-access'};
 if(artisanAwards(s,e.x.maker,e.d.profession).some(v=>v.design===e.x.design))return {reason:'already-distinguished'};
 if(!career?.skills.includes(c.skill)||mastery<c.minimumMastery)return {reason:'professional-capability'};
 return {certification:{...c,item:p.item,maker:e.x.maker,adjustment:Math.floor((mastery-c.challenge)/10)}};
}
export function applyCertification(s,q,p){
 const e=eligible(s,p.item),career=s.actors[p.maker].career[e.d.profession],before=career.reputation;
 career.reputation=Math.min(100,before+e.a.reputation);
 (s.goods.distinctions??={})[p.item]={target:q.targetId,assessor:q.actorId,revision:s.revision};
 return {item:p.item,maker:p.maker,profession:e.d.profession,title:e.a.title,reputationDelta:career.reputation-before,reputation:career.reputation};
}
export function distinctionView(s,item){
 const v=s.goods?.distinctions?.[item];if(!v)return null;
 const e=eligible(s,item);return {title:e.a.title,assessor:v.assessor,revision:v.revision};
}
