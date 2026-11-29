// A finite event is an actual condition and a response, not a separate quest inventory.
import {riftDisrupted} from './rift-window.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k)),id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x),int=(x,a,b)=>Number.isSafeInteger(x)&&x>=a&&x<=b,MAX=Number.MAX_SAFE_INTEGER;
// A relief order can depend on the loss of a particular charted route.
// It does not confiscate stock, fabricate demand or alter the rift itself.
function disrupted(s,l,time=s.time){return !own(l,'disruptionRift')||riftDisrupted(s.dimensionalRifts[l.disruptionRift],time);}
export function registerEvents(s,inputs){
 for(const [key,v] of Object.entries(inputs.worldEventLaws??{})){const m=s.worldEventLaws??={};if(!id(key)||own(m,key)||!rec(v)||s.targets[v.response]?.progress!==0||s.targets[v.response]?.goods?.uses!==1)throw Error('invalid event registration');m[key]=structuredClone(v);}
}
export function validateEvents(s){
 for(const k of ['worldEventLaws','worldEvents'])if(own(s,k)&&!rec(s[k]))throw Error('invalid event registry');
 const targets=new Set();
 for(const [key,l] of Object.entries(s.worldEventLaws??{})){
  const t=s.targets[l?.response],g=t?.goods;
  if(!id(key)||!only(l,['name','location','fact','stockOwner','item','threshold','duration','response','disruptionRift'])||typeof l.name!=='string'||!l.name.trim()||!id(l.location)||!own(s.world?.facts,l.fact)||!own(s.goods?.stocks,l.stockOwner)||!own(s.goods?.items,l.item)||!int(l.threshold,0,1000000)||!int(l.duration,60,30*86400)||!g||g.kind!=='sell'||g.vendor!==l.stockOwner||g.item!==l.item||!g.requiresKnowledge?.includes(l.fact)||g.uses>1||t.location!==l.location||targets.has(l.response))throw Error('invalid world event law');
  if(own(l,'disruptionRift')&&(!id(l.disruptionRift)||!own(s.dimensionalRifts,l.disruptionRift)))throw Error('invalid event rift dependency');
  targets.add(l.response);
 }
 for(const [key,e] of Object.entries(s.worldEvents??{})){
  const l=s.worldEventLaws?.[key];if(!l||!only(e,['status','openedAt','closesAt','openedRevision','openingStock','closedAt','closedRevision','actor','receipt'])||!['open','resolved','expired'].includes(e.status)||!int(e.openedAt,0,s.time)||!int(e.openedRevision,1,s.revision)||!int(e.openingStock,0,l.threshold)||e.closesAt!==e.openedAt+l.duration||!int(e.closesAt,1,MAX)||!disrupted(s,l,e.openedAt))throw Error('invalid world event');
  if(e.status==='open'){if(Object.keys(e).length!==5||s.targets[l.response].goods.uses!==1)throw Error('invalid open event');continue;}
  if(!int(e.closedAt,e.openedAt,s.time)||!int(e.closedRevision,e.openedRevision+1,s.revision))throw Error('invalid event closure');
  if(e.status==='expired'){if(e.closedAt<e.closesAt||own(e,'actor')||own(e,'receipt'))throw Error('invalid event expiration');continue;}
  const receipt=s.history?.[e.receipt]?.result;
  if(e.closedAt>e.closesAt||!own(s.actors,e.actor)||!id(e.receipt)||receipt?.revision!==e.closedRevision||receipt.success!==true||receipt.inventory?.kind!=='sell'||!receipt.worldEvents?.some(x=>x.id===key&&x.status==='resolved'&&x.actor===e.actor)||s.targets[l.response].goods.uses!==0)throw Error('invalid event delivery receipt');
 }
}
export function prepareEvent(s,q){
 const entry=Object.entries(s.worldEventLaws??{}).find(([,l])=>l.response===q.targetId);if(!entry)return null;
 const [key,l]=entry,e=s.worldEvents?.[key];
 return q.intent==='sell'&&e?.status==='open'&&s.time<e.closesAt&&s.time+s.targets[q.targetId].goods.seconds<=e.closesAt&&s.actors[q.actorId].knowledge.includes(l.fact)?null:{reason:'event-unavailable'};
}
export function advanceEvents(s,q,result){
 const changed=[];
 for(const [key,l] of Object.entries(s.worldEventLaws??{})){
  const e=s.worldEvents?.[key],stock=s.goods.stocks[l.stockOwner][l.item]??0;
  if(e?.status==='open'){
   if(q.targetId===l.response&&result.success&&result.inventory?.kind==='sell'){Object.assign(e,{status:'resolved',closedAt:s.time,closedRevision:s.revision,actor:q.actorId,receipt:q.requestId});changed.push({id:key,status:'resolved',actor:q.actorId});}
   else if(s.time>=e.closesAt){Object.assign(e,{status:'expired',closedAt:s.time,closedRevision:s.revision});changed.push({id:key,status:'expired'});}
  }else if(!e&&stock<=l.threshold&&disrupted(s,l)&&s.time<=MAX-l.duration){(s.worldEvents??={})[key]={status:'open',openedAt:s.time,closesAt:s.time+l.duration,openedRevision:s.revision,openingStock:stock};changed.push({id:key,status:'open'});}
 }
 return changed;
}
export function eventGoals(s,a){
 return Object.entries(s.worldEventLaws??{}).filter(([key,l])=>s.worldEvents?.[key]?.status==='open'&&s.time<s.worldEvents[key].closesAt&&a.knowledge.includes(l.fact)&&(s.goods.stocks[Object.keys(s.actors).find(k=>s.actors[k]===a)]?.[l.item]??0)>=s.targets[l.response].goods.quantity).map(([key,l])=>({id:'event-'+key,source:'event',targetId:l.response,intent:'sell',motive:'growth',priority:85,repeat:true,done:false}));
}
export function eventView(s,a){
 const actor=s.actors[a],items=Object.entries(s.worldEventLaws??{}).filter(([key,l])=>s.worldEvents?.[key]&&actor.knowledge.includes(l.fact)).map(([id,l])=>{const e=s.worldEvents[id];return {id,name:l.name,location:l.location,status:e.status==='open'&&s.time>=e.closesAt?'expired':e.status,closesAt:e.closesAt,...(e.status==='open'&&s.time<e.closesAt?{response:l.response,quantity:s.targets[l.response].goods.quantity,price:s.targets[l.response].goods.price}:{}),...(e.actor===a?{completedByYou:true}:{})};});return items.length?{worldEvents:items}:{};
}
