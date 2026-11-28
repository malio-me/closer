// A physical territory may outlast any individual campaign. Historical fronts
// retain their records; a single terminal front owns its present-day condition.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
export function currentFront(s,location){
 const fronts=s.militaryFronts??{},entries=Object.entries(fronts).filter(([,f])=>f?.location===location);
 const superseded=new Set(entries.map(([,f])=>f.supersedes).filter(Boolean));
 return entries.find(([k])=>!superseded.has(k))??null;
}
export function ownerAt(s,location){return currentFront(s,location)?.[1].owner;}
export function isCurrentFront(s,k){const f=s.militaryFronts?.[k];return !!f&&currentFront(s,f.location)?.[0]===k;}
export function newFront(s,k,v){
 const existing=currentFront(s,v.location);
 if(!existing){
  if(own(v,'supersedes'))throw Error('invalid predecessor front');
  return {...structuredClone(v),...(v.terrain==='fortified'?{fortification:100}:{}),revision:s.revision};
 }
 const [prior,f]=existing;
 if(v.supersedes!==prior||s.militaryCampaigns[f.campaign]?.status!=='ended'||f.campaign===v.campaign||v.owner!==f.owner||v.terrain!==f.terrain||s.militaryCampaigns[v.campaign]?.status!=='planned')throw Error('territorial continuity required');
 return {...structuredClone(v),...(v.terrain==='fortified'?{fortification:f.fortification??0}:{}),revision:s.revision};
}
export function validateTerritorialContinuity(s){
 const fronts=s.militaryFronts??{},wars=s.militaryCampaigns??{},successors=new Map(),roots=new Map();
 for(const [k,f] of Object.entries(fronts)){
  if(!own(f,'supersedes')){
   if(roots.has(f.location))throw Error('duplicate territorial root');
   roots.set(f.location,k);continue;
  }
  const prior=fronts[f.supersedes],originalOwner=f.occupations?.[0]?.from??f.owner;
  if(!own(fronts,f.supersedes)||f.supersedes===k||!prior||successors.has(f.supersedes)||prior.location!==f.location||prior.terrain!==f.terrain||prior.campaign===f.campaign||wars[prior.campaign]?.status!=='ended'||prior.owner!==originalOwner)throw Error('invalid territorial continuity');
  successors.set(f.supersedes,k);
 }
 const visited=new Set();
 for(const root of roots.values()){
  let k=root;
  while(k!==undefined){if(visited.has(k))throw Error('cyclic territory');visited.add(k);k=successors.get(k);}
 }
 if(visited.size!==Object.keys(fronts).length)throw Error('unrooted territorial chain');
}
