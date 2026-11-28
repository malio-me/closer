// Abstract fantasy game-balance law, shared across single and combined formations.
// Power is delivered by the original native applications; no new universal rank.
const big=BigInt,ceil=(a,b)=>(a+b-1n)/b;
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export function oppositionDC(attack,defend,terrain=0){
 const a=big(attack),b=big(defend),strong=a>b?a:b,weak=a>b?b:a;
 if(weak<1n)throw Error('nonpositive formation power');
 // Each doubling matters; a d20 contest cannot make a negligible formation
 // equivalent to a much larger supernatural force.
 let levels=0;
 for(let x=weak;x*2n<=strong&&levels<12;x*=2n)levels++;
 const fractional=Number(4n*(strong-weak)/strong);
 const signed=(a>=b?-1:1)*(levels*3+fractional);
 return clamp(12+signed+terrain,1,50);
}
export function impactBudget(sourcePower,targetPopulation,rate){
 if(!targetPopulation||!sourcePower)return 0;
 const a=big(sourcePower),b=big(targetPopulation),r=big(rate);
 const byOutput=a*r/100n,byExposure=ceil(b*r,100n);
 return Number(byOutput<byExposure?byOutput:byExposure);
}
export function distributeImpact(units,total){
 const population=units.reduce((v,u)=>v+big(u.active),0n),budget=big(total);
 if(population===0n)return units.map(()=>0);
 let prefix=0n,previous=0n;
 return units.map(u=>{prefix+=big(u.active);const next=prefix*budget/population;const count=Number(next-previous);previous=next;return count;});
}
export function moraleImpact(base,loss,population){
 if(base>=0)return base;
 // Even an opposed defeat has a morale consequence, but the severe penalty
 // requires actual loss of readiness. A negligible attack cannot rout a vast army.
 const percent=population?Number(big(loss)*100n/big(population)):0;
 return -Math.min(-base,2+percent);
}
export function resistancePerPerson(u,kind){
 const affinity=(u.kind==='arcane'&&kind==='magical'||u.kind==='guardian'&&kind==='kinetic')?2:0;
 return 4+Math.floor(u.training/25)+affinity;
}
export function formationChannel(units){
 const magical=units.reduce((v,u)=>v+(u.kind==='arcane'?u.active:0),0),total=units.reduce((v,u)=>v+u.active,0);
 return magical*2>total?'magical':'kinetic';
}
