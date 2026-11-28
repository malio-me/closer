// Pursuit is an observation and a later ordinary movement, never a queued
// attack or a second clock. Memories use the existing actor-owned journal.
const live=(s,a)=>!!s.actors[a]?.living?.health.hp&&!s.lifecycles?.[a]?.death&&!s.reincarnations?.[a];
const hostile=new Set(['attacked-hit','attacked-miss','combat-hit','combat-miss','combat-countered','combat-suppressed','combat-staggered']);
const WINDOW=60;
function knownHostility(s,a,b){
 const memory=s.actors[a]?.agency?.memory??[];
 for(let i=memory.length-1;i>=0;i--){
  const e=memory[i],t=s.targets[e.targetId],c=t?.combat;
  if(s.time-e.time>90)continue;
  const outgoing=e.actorId===a&&t?.context?.actorId===a&&c?.kind==='strike'&&c.opponent===b;
  const incoming=e.actorId===b&&t?.context?.actorId===b&&(c?.kind==='strike'&&c.opponent===a||c?.kind==='area'&&c.opponents.includes(a));
  if(outgoing&&e.outcome==='combat-defeated')return false;
  if((outgoing||incoming)&&hostile.has(e.outcome))return true;
 }
 return false;
}
const remember=(n,a,b,targetId,outcome)=>n.actors[a].agency.memory.push({revision:n.revision,time:n.time,actorId:b,targetId,intent:'move',outcome});
// Only an observer present at departure, with existing hostile contact and
// knowledge of the visible route, gains a trace. No hidden route is exposed.
export function observeDeparture(s,n,a,targetId,protectedRoute){
 const t=s.targets[targetId],route=t?.travel;
 if(!route||t.secret||route.concealed||protectedRoute)return;
 for(const [b,observer] of Object.entries(s.actors)){
  if(a===b||!live(s,b)||!observer.agency?.combatTactics||observer.location!==t.location||
     route.knowledge&&!observer.knowledge.includes(route.knowledge)||!knownHostility(s,b,a))continue;
  remember(n,b,a,targetId,'combat-trail');
 }
}
export function pursuitTrails(s,a){
 const actor=s.actors[a],memory=actor.agency?.memory??[],seen=new Set(),trails=[];
 for(let i=memory.length-1;i>=0;i--){
  const e=memory[i],t=s.targets[e.targetId];
  if(e.intent!=='move'||e.outcome!=='combat-trail'||seen.has(e.actorId))continue;
  seen.add(e.actorId);
  if(s.time-e.time>WINDOW||!t?.travel||t.secret||t.travel.concealed||
     t.location!==actor.location||t.travel.knowledge&&!actor.knowledge.includes(t.travel.knowledge))continue;
  // A trace already followed is spent as information, not as a route use.
  if(memory.slice(i+1).some(x=>x.actorId===a&&x.intent==='move'&&x.targetId===e.targetId))continue;
  trails.push({actorId:e.actorId,targetId:e.targetId,time:e.time});
 }
 return trails;
}
export function observePursuitArrival(s,n,a,targetId){
 const trail=pursuitTrails(s,a).filter(x=>x.targetId===targetId);
 for(const x of trail){
  // The only current enemy-location check is at the actual arrival site,
  // never during planning. An old trail can lead to an empty location.
  if(live(n,x.actorId)&&n.actors[x.actorId].location===n.actors[a].location)
   remember(n,a,x.actorId,targetId,'pursuit-contact');
 }
}
export function pursuitContacts(s,a){
 const actor=s.actors[a],memory=actor.agency?.memory??[];
 return memory.filter(e=>e.outcome==='pursuit-contact'&&e.intent==='move'&&s.time-e.time<=WINDOW&&s.targets[e.targetId]?.travel?.to===actor.location&&live(s,e.actorId)&&s.actors[e.actorId].location===actor.location&&knownHostility(s,a,e.actorId));
}
