import {quote,type Stock} from './market';

export const intervals = [1,3,5,15,20,30,60,'day','week','month','year'] as const;
export type Interval = typeof intervals[number];
export function intervalLabel(step:Interval){
 if(typeof step==='number')return step===60?'1시간':step+'분';
 return {day:'일봉',week:'주봉',month:'월봉',year:'년봉'}[step];
}
const kst=540;
export function limits(step:Interval){
 return step==='year'?[4,12,30]:step==='month'?[8,36,180]:[12,70,240];
}
// Positive offsets move towards older candles. Bound the right edge at the current bar.
export function zoomRange(step:Interval,count:number,offset:number,closer:boolean,anchor:number){
 const [min,,max]=limits(step);
 const next=Math.max(min,Math.min(max,Math.round(count*(closer ? 0.8 : 1.25))));
 const shift=Math.round((count-next)*(1-anchor));
 return {count:next,offset:Math.max(0,offset+shift)};
}
export function boundary(t:number,step:Interval,ago:number){
 const local=t+kst;
 if(typeof step==='number')return (Math.floor(local/step)-ago)*step-kst;
 const day=Math.floor(local/1440);
 if(step==='day')return (day-ago)*1440-kst;
 if(step==='week')return (day-(day+3)%7-7*ago)*1440-kst;
 const now=new Date(local*60000);
 return Date.UTC(now.getUTCFullYear()-(step==='year'?ago:0),step==='month'?now.getUTCMonth()-ago:0,1)/60000-kst;
}
export function candle(stock:Stock,t:number,step:Interval,ago:number){
 const start=boundary(t,step,ago);
 const end=ago===0?t:boundary(t,step,ago-1)-1;
 const open=quote(stock,start-1),close=quote(stock,end);
 let high=Math.max(open,close),low=Math.min(open,close);
 // Use every minute for intraday bars and a bounded sample for longer simulated intervals.
 const stride=Math.max(1,Math.ceil((end-start+1)/96));
 for(let m=start;m<end;m+=stride){
   const p=quote(stock,m);
   high=Math.max(high,p);low=Math.min(low,p);
 }
 const wick=stock.base*(.0005+.001*Math.abs(Math.sin(start)));
 return {start,end,open,close,high:high+wick,low:low-wick,vol:5+Math.abs(Math.sin(start*.134)*Math.cos(start))*27};
}
export function tickLabel(minute:number,step:Interval){
 const iso=new Date((minute+kst)*60000).toISOString();
 if(typeof step==='number')return iso.slice(11,16);
 if(step==='year')return iso.slice(0,4);
 if(step==='month')return iso.slice(0,7).replace('-','.');
 return iso.slice(5,10).replace('-','/');
}
