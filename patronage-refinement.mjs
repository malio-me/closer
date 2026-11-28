// Incremental return from living beneficiaries, not passive money from empty buildings.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
export const legacyHallPrice=Object.freeze([3000,8000,5]);
export function legacyInvestmentIncome(s,g,eligibleLineage,eligibleFaith,officer){
 const account=s.patronages?.[g];if(!account?.refinement||account.status!=='recognised')return {shrine:0,array:0,hall:0,total:0};
 const shrines=Object.entries(s.patronageShrines??{}).filter(([k,z])=>z.patron===g&&z.status==='built'&&s.mysticismSites?.[k]?.patron===g);
 const assets=Object.values(s.patronageInvestments??{}).filter(z=>z.patron===g&&z.status==='built');
 const people=Object.keys(s.actors).sort(),faith=new Set(),lineage=new Set(),members=new Set();
 const at=(a,k)=>s.actors[a]?.location===s.mysticismSites[k].location&&s.actors[a]?.knowledge.includes(s.mysticismSites[k].fact);
 for(const [k] of shrines.sort(([a],[b])=>a.localeCompare(b))){
  const staffed=people.some(a=>a!==g&&at(a,k)&&officer(s,a,account.organisation,'treasury'));
  if(!staffed)continue;
  const array=assets.some(z=>z.kind==='array'&&z.site===k),hall=assets.some(z=>z.kind==='legacy-hall'&&z.site===k);
  let places=8;
  for(const a of people){if(!at(a,k))continue;const f=eligibleFaith(s,a,g),n=eligibleLineage(s,a,g);
   if(f)faith.add(a);if(n&&array)lineage.add(a);
   if(hall&&places>0&&!members.has(a)&&(f||n)&&own(s.organisations?.[account.organisation]?.members,a)&&s.actors[a].knowledge.includes(account.fact)){members.add(a);places--;}
  }
 }
 const result={shrine:faith.size,array:2*lineage.size,hall:2*members.size};return {...result,total:result.shrine+result.array+result.hall};
}
