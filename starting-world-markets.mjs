// Commercial circulation uses the existing goods, treasury, knowledge and
// travel owners. These are opening assets and public quotes, not infinite stock.
export const marketRoutes=[
 {id:'grain-road',from:'valedorn',to:'dravaryn',item:'highmere-grain',name:'Highmere grain',kind:'food',buy:3,sell:7,merchant:'Anwen Pike',traits:[80,86,73,51,78]},
 {id:'glass-road',from:'asteria',to:'elaris',item:'luminspire-glass',name:'Luminspire glass',kind:'material',buy:4,sell:9,merchant:'Varek Linn',traits:[86,77,69,57,72]},
 {id:'salt-road',from:'lythria',to:'valedorn',item:'tidehaven-salt',name:'Tidehaven salt',kind:'material',buy:3,sell:6,merchant:'Mira Quay',traits:[72,88,80,60,75]}
];
const markets={
 valedorn:['Highmere Charter Exchange','power-graincompact'],
 asteria:['Luminspire Artisans Exchange','power-glassleague'],
 dravaryn:['Ironwatch Convoy Exchange','power-winterwatch'],
 lythria:['Tidehaven Cargo Exchange','power-tidecompact'],
 elaris:['Silvergrove Stewardship Exchange','power-grovekeepers']
};
export function regionalMarketBatch(h){
 const {batch,entity,link,fact,person,career}=h,b=batch();b.items={};
 for(const [region,[name,partner]] of Object.entries(markets)){
  const id='market-'+region,location=region+'-capital';
  b.entities[id]=entity('market',name,'Local trading exchange with finite opening inventories and published purchase orders.',[link('entity',location),link('entity',partner)]);
  b.accounts.push(id);b.stocks[id]={};
 }
 for(const x of marketRoutes){
  const source='market-'+x.from,dest='market-'+x.to,actor='merchant-'+x.id,info='fact-'+x.id,buy=x.id+'-buy',sell=x.id+'-sell';
  b.items[x.item]={name:x.name,kind:x.kind};b.stocks[source][x.item]=24;
  b.facts[info]=fact(source,x.name+' is offered in lots of two for '+x.buy+' coins at '+markets[x.from][0]+'. '+markets[x.to][0]+' posts a '+x.sell+'-coin purchase order per lot. Actual stock and available funds can change before arrival.');
  const location=x.from+'-capital',base={cost:0,seconds:300,dc:0,uses:12,item:x.item,quantity:2};
  b.targets[buy]={location,progress:0,goods:{...base,kind:'buy',vendor:source,price:x.buy}};
  b.targets[sell]={location:x.to+'-capital',progress:0,goods:{...base,kind:'sell',vendor:dest,price:x.sell}};
  person(b,{id:actor,name:x.merchant,location,age:32,story:x.merchant+' is an independent travelling merchant who knows the published '+x.name+' quotations.',traits:x.traits,job:career('commerce',['accounting'],9,8),org:source,share:[info]});
  b.actors[actor].agency.livelihood={coinReserve:2,stock:{},opportunities:{[buy]:info,[sell]:info},commerce:[{buy,sell,margin:2}]};
  b.targets['read-'+x.id]={location,progress:0,social:{npc:actor,kind:'request-knowledge',topic:info,seconds:300}};
 }
 return b;
}
