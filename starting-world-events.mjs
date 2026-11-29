// A local shortage opens a finite paid delivery, using actual exchange stock.
export function eventBatch(h){
 const {batch,entity,fact,link}=h,b=batch();
 const market='market-valedorn',location='valedorn-capital',item='highmere-grain',key='highmere-shortage',info='fact-'+key,response='highmere-emergency-delivery';
 b.entities[key]=entity('event-notice','Highmere Emergency Grain Order','A standing public notice describing a conditional relief purchase.',[link('entity',market)]);
 b.facts[info]=fact(key,'The Highmere exchange opens a limited emergency grain order when its available grain falls to eight units or fewer. The first successful delivery of two units within three days receives eight coins from its real treasury.');
 b.targets[response]={location,progress:0,goods:{kind:'sell',cost:0,seconds:300,dc:0,uses:1,item,quantity:2,vendor:market,price:8,requiresKnowledge:[info]}};
 b.worldEventLaws={[key]:{name:'Highmere Emergency Grain Order',location,fact:info,stockOwner:market,item,threshold:8,duration:259200,response}};
 const npc='merchant-grain-road';
 b.targets['read-'+key]={location,progress:0,social:{npc,kind:'request-knowledge',topic:info,seconds:60}};
 return {b,npc,info};
}
