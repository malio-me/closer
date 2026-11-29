// Pure schedule arithmetic for the existing dimensional rift registry.
// No independent clock, mutable connection state or scheduler.
const MAX=Number.MAX_SAFE_INTEGER;
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
export function validRiftWindow(r){
 return !!r&&int(r.opensAt,0,MAX)&&int(r.closesAt,r.opensAt+1,MAX)&&
  (!Object.hasOwn(r,'period')||int(r.period,r.closesAt-r.opensAt+1,MAX-r.closesAt));
}
export function riftWindow(r,time){
 const {opensAt,closesAt,period}=r;
 if(time<opensAt)return {schedule:'not-yet-open',windowOpensAt:null,windowClosesAt:null,nextOpensAt:opensAt};
 if(period===undefined)return {schedule:time<closesAt?'open':'closed',windowOpensAt:opensAt,windowClosesAt:closesAt,nextOpensAt:null};
 const duration=closesAt-opensAt,phase=(time-opensAt)%period,start=time-phase;
 // Only whole, representable windows can open; no overflowing timestamps.
 if(start>MAX-duration)return {schedule:'closed',windowOpensAt:start-period,windowClosesAt:start-period+duration,nextOpensAt:null};
 const end=start+duration,next=start<=MAX-duration-period?start+period:null;
 return {schedule:time<end?'open':'closed',windowOpensAt:start,windowClosesAt:end,nextOpensAt:next};
}
export function canCrossRift(r,time,seconds){
 const w=riftWindow(r,time);
 return w.schedule==='open'&&int(seconds,1,MAX)&&seconds<=w.windowClosesAt-time;
}
export function riftDisrupted(r,time){
 return time>=r.closesAt&&riftWindow(r,time).schedule==='closed';
}
