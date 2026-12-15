import {stocks,type Stock} from './market';

// Synthetic, two-sided trades between three groups. No live investor feed.
export function dailyFlows(stock:Stock,minute:number,days:number){
 let cursor=Math.floor((minute+540)/1440);
 return Array.from({length:days},()=>{
   while([0,6].includes(new Date(cursor*86400000).getUTCDay()))cursor--;
   const day=cursor--;
   let seed=(Math.imul(day,0x9e3779b1)^Math.imul(stocks.indexOf(stock)+1,0x85ebca6b))>>>0;
   function random(){
     seed=(Math.imul(1664525,seed)+1013904223)>>>0;
     return seed/4294967296;
   }
   const rows=Array.from({length:3},()=>({buy:0,sell:0}));
   for(let buyer=0;buyer<3;buyer++)for(let seller=0;seller<3;seller++){
     if(buyer===seller)continue;
     const volume=Math.floor(10000+random()*140000);
     rows[buyer].buy+=volume;
     rows[seller].sell+=volume;
   }
   return {date:new Date(day*86400000).toISOString().slice(5,10).replace('-','/'),rows};
 });
}
