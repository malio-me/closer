// Anonymous military surrender and postwar settlement. Custody is not a
// transfer of named character control, nor an additional source of soldiers.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),int=(x,min,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const only=(x,ks)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>ks.includes(k));
const active=u=>u.active>0&&u.morale>=20;
const live=(s,a)=>s.actors[a]?.living?.health.hp>0&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const permits=(s,o,a)=>s.organisations[o]?.roles[s.organisations[o]?.members[a]?.role]?.permissions.some(x=>x==='command'||x==='appoint');
const hostile=(s,w)=>w.status==='active'&&(s.politics?.rivalries??[]).some(r=>r.from!==r.to&&w.sides.includes(r.from)&&w.sides.includes(r.to))&&!Object.values(s.politics?.treaties??{}).some(r=>r.status==='active'&&r.kind==='truce'&&r.from!==r.to&&w.sides.includes(r.from)&&w.sides.includes(r.to));
const WINDOW=86400;
export const settlementKinds=['offer-surrender','cancel-surrender','accept-surrender','release-prisoners','demobilize','requisition'];
export function captiveCount(u){return (u.custody?.active??0)+(u.custody?.wounded??0);}
export function validSettlement(s,t){
 const p=t.warfare,u=s.militaryUnits[p.unit],v=s.militaryUnits[p.opponent],w=s.militaryCampaigns[p.campaign],f=s.militaryFronts[p.front],a=t.context.actorId;
 if(!u||!w.sides.includes(u.org))return false;
 const keys=['kind','campaign','unit'];
 if(p.kind==='demobilize')return only(p,keys)&&u.commander===a;
 if(!f||f.campaign!==p.campaign||f.location!==t.location)return false;
 if(p.kind==='release-prisoners')return only(p,[...keys,'front','org'])&&w.sides.includes(p.org)&&p.org!==u.org;
 if(u.commander!==a)return false;
 if(p.kind==='requisition')return only(p,[...keys,'front','depot','amount'])&&own(s.militaryDepots,p.depot)&&s.militaryDepots[p.depot].location===f.location&&s.militaryDepots[p.depot].org!==u.org&&w.sides.includes(s.militaryDepots[p.depot].org)&&int(p.amount,1,1000000000);
 if(p.kind==='cancel-surrender')return only(p,[...keys,'front']);
 return only(p,[...keys,'front','opponent'])&&v&&u.org!==v.org&&w.sides.includes(v.org);
}
export function validateSettlement(s,k,u){
 const x=u.surrenderOffer;
 if(own(u,'surrenderOffer')){
  const t=s.targets[x?.target],r=s.history?.[x?.receipt]?.result,m=r?.military;
  if(!only(x,['campaign','front','opponent','until','target','receipt','revision'])||!t||t.warfare?.kind!=='offer-surrender'||t.warfare.unit!==k||t.warfare.campaign!==x.campaign||t.warfare.front!==x.front||t.warfare.opponent!==x.opponent||t.context.uses!==0||t.progress!==1||!int(x.until,1)||x.until-s.time>WINDOW||!int(x.revision,1,s.revision)||r?.revision!==x.revision||r?.success!==true||m?.kind!=='offer-surrender'||m.until!==x.until)throw Error('invalid military surrender offer');
 }
 if(own(u,'custody')){
  const c=u.custody,w=s.militaryCampaigns[c?.campaign],f=s.militaryFronts[c?.front],r=s.history?.[c?.receipt]?.result,m=r?.military;
  if(!only(c,['campaign','front','holder','active','wounded','revision','receipt'])||!w||!w.sides.includes(c.holder)||!w.sides.includes(u.org)||c.holder===u.org||f?.campaign!==c.campaign||!int(c.active,0,u.capacity)||!int(c.wounded,0,u.capacity)||!captiveCount(u)||u.active||u.wounded||u.surrenderOffer||!int(c.revision,1,s.revision)||r?.revision!==c.revision||r?.success!==true||m?.kind!=='accept-surrender'||m.opponent!==k||m.prisoners!==c.active+c.wounded)throw Error('invalid military custody');
 }
}
export function activeSurrender(s,u){return u.surrenderOffer?.until>s.time?u.surrenderOffer:null;}
export function prepareSettlement(s,q,t){
 const p=t.warfare,a=q.actorId,u=s.militaryUnits[p.unit],v=s.militaryUnits[p.opponent],w=s.militaryCampaigns[p.campaign],f=s.militaryFronts[p.front];
 const bad={reason:'military-settlement-unavailable'};
 if(!validSettlement(s,t)||!live(s,a))return bad;
 if(p.kind==='release-prisoners'){
  if(!permits(s,p.org,a)||u.custody?.holder!==p.org||u.custody.campaign!==p.campaign||u.custody.front!==p.front)return bad;
  return {p,certain:true};
 }
 if(!permits(s,u.org,a)||u.commander!==a||u.location!==t.location||u.custody)return bad;
 if(p.kind==='demobilize'){
  if(w.status!=='ended'||u.home!==undefined&&u.location!==u.home||!u.active)return bad;
  return {p,certain:true};
 }
 if(!hostile(s,w))return {reason:'military-diplomacy'};
 if(p.kind==='offer-surrender'){
  if(!Number.isSafeInteger(s.time+WINDOW)||activeSurrender(s,u)||!(u.active||u.wounded)||v.location!==u.location||!active(v))return bad;
 }else if(p.kind==='cancel-surrender'){
  if(activeSurrender(s,u)?.front!==p.front)return bad;
 }else if(p.kind==='accept-surrender'){
  const offer=activeSurrender(s,v);
  if(!offer||offer.opponent!==p.unit||offer.campaign!==p.campaign||offer.front!==p.front||v.location!==u.location||!active(u)||activeSurrender(s,u)||!live(s,v.commander)||!(v.active||v.wounded))return bad;
 }else if(p.kind==='requisition'){
  const d=s.militaryDepots[p.depot],item=u.supplyItem;
  if(f.owner!==u.org||!active(u)||!s.organisations[u.org].roles[s.organisations[u.org].members[a].role].permissions.includes('treasury')||(s.goods.stocks[p.depot][item]??0)<p.amount||u.supplies>1000000000-p.amount)return bad;
 }
 return {p,certain:true};
}
export function applySettlement(s,q,z){
 const p=z.p,u=s.militaryUnits[p.unit],v=s.militaryUnits[p.opponent],r={kind:p.kind,campaign:p.campaign,unit:p.unit};
 if(p.kind==='offer-surrender'){
  const until=s.time+WINDOW;
  u.surrenderOffer={campaign:p.campaign,front:p.front,opponent:p.opponent,until,target:q.targetId,receipt:q.requestId,revision:s.revision};
  delete u.assembly;delete u.nativeSupport;delete u.nativeWard;r.until=until;
 }else if(p.kind==='cancel-surrender')delete u.surrenderOffer;
 else if(p.kind==='accept-surrender'){
  const count=v.active+v.wounded;
  v.custody={campaign:p.campaign,front:p.front,holder:u.org,active:v.active,wounded:v.wounded,revision:s.revision,receipt:q.requestId};
  v.active=0;v.wounded=0;v.morale=0;v.revision=s.revision;
  delete v.surrenderOffer;delete v.assembly;delete v.nativeSupport;delete v.nativeWard;
  r.opponent=p.opponent;r.prisoners=count;
 }else if(p.kind==='release-prisoners'){
  const c=u.custody;r.released=captiveCount(u);
  u.reserve+=c.active;u.wounded+=c.wounded;delete u.custody;
 }else if(p.kind==='demobilize'){
  r.demobilized=u.active;u.reserve+=u.active;u.active=0;
  delete u.assembly;delete u.nativeSupport;delete u.nativeWard;
 }else if(p.kind==='requisition'){
  const stock=s.goods.stocks[p.depot],item=u.supplyItem,left=stock[item]-p.amount;
  if(left)stock[item]=left;else delete stock[item];
  u.supplies+=p.amount;s.militaryDepots[p.depot].revision=s.revision;r.depot=p.depot;r.transferred=p.amount;
 }
 u.revision=s.revision;return r;
}
export function recordOccupation(s,f,owner){
 const previous=f.owner;
 f.owner=owner;f.revision=s.revision;
 (f.occupations??=[]).push({from:previous,to:owner,time:s.time,revision:s.revision});
 return {previousOwner:previous,owner};
}
export function validateOccupation(s,f){
 if(!own(f,'occupations'))return;
 const w=s.militaryCampaigns[f.campaign],log=f.occupations;
 if(!Array.isArray(log)||!log.length||log.some((x,i)=>!only(x,['from','to','time','revision'])||x.from===x.to||!w.sides.includes(x.from)||!w.sides.includes(x.to)||!int(x.time,0,s.time)||!int(x.revision,1,s.revision)||i>0&&(x.from!==log[i-1].to||x.revision<=log[i-1].revision||x.time<log[i-1].time))||log.at(-1).to!==f.owner)throw Error('invalid military occupation history');
}
export function prisonerView(s,a){
 return Object.entries(s.militaryUnits??{}).filter(([,u])=>u.custody&&own(s.organisations[u.custody.holder]?.members,a)).map(([unit,u])=>({unit,org:u.org,campaign:u.custody.campaign,front:u.custody.front,count:captiveCount(u)}));
}
