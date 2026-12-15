import {useEffect,useRef,useState,type PointerEvent} from 'react';
import type {Stock} from '../lib/market';
import {Minus,Plus,RotateCcw} from 'lucide-react';
import {candle,intervalLabel,limits,tickLabel,zoomRange,type Interval} from '../lib/candles';
export default function Chart({stock,t,step}:{stock:Stock,t:number,step:Interval}){
 const [min,initial,max]=limits(step);
 const [{count,offset},setRange]=useState({count:initial,offset:0});
 const drag=useRef<{id:number,x:number,offset:number}|null>(null);
 const historySize=step==='year'?60:step==='month'?720:step==='week'?3000:step==='day'?20000:1000000;
 const clamp=(n:number,len:number)=>Math.min(historySize-len,Math.max(0,n));
 function panStart(e:PointerEvent<SVGSVGElement>){
   if(!e.isPrimary||e.button!==0)return;
   e.currentTarget.setPointerCapture(e.pointerId);
   drag.current={id:e.pointerId,x:e.clientX,offset};
 }
 function panMove(e:PointerEvent<SVGSVGElement>){
   const origin=drag.current;
   if(!origin||origin.id!==e.pointerId)return;
   const dx=(e.clientX-origin.x)*count/plot;
   const next=clamp(origin.offset+Math.round(dx),count);
   if(next!==offset)setRange({count,offset:next});
 }
 function panEnd(e:PointerEvent<SVGSVGElement>){
   if(e.type==='pointerup')panMove(e);
   if(drag.current?.id===e.pointerId)drag.current=null;
 }
 function zoom(closer:boolean,anchor=1){
   if(drag.current)return;
   setRange(r=>{
    const z=zoomRange(step,r.count,r.offset,closer,anchor);
    return {...z,offset:clamp(z.offset,z.count)};
   });
 }
 const ref=useRef<SVGSVGElement>(null);
 const [size,setSize]=useState({width:760,height:245});
 useEffect(()=>{
   const observer=new ResizeObserver(([entry])=>{
     const {width,height}=entry.contentRect;
     if(width && height)setSize({width,height});
   });
   if(ref.current)observer.observe(ref.current);
   return ()=>observer.disconnect();
 },[]);
 const w=Math.max(250,size.width),h=size.height,plot=w-69;
 useEffect(()=>{
   const svg=ref.current;
   if(!svg)return;
   let accumulated=0,last=0;
   function wheel(e:WheelEvent){
     if(e.ctrlKey||e.metaKey||!e.deltaY||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
     e.preventDefault();
     if(e.timeStamp-last>200||e.deltaY*accumulated<0)accumulated=0;
     last=e.timeStamp;
     accumulated+=e.deltaMode?e.deltaY*40:e.deltaY;
     if(Math.abs(accumulated)<32)return;
     const rect=svg!.getBoundingClientRect();
     const anchor=Math.min(1,Math.max(0,(e.clientX-rect.left)/(rect.width-69)));
     zoom(accumulated<0,anchor);
     accumulated=0;
   }
   svg.addEventListener('wheel',wheel,{passive:false});
   return ()=>svg.removeEventListener('wheel',wheel);
 },[step]);
 const bars=Array.from({length:count},(_,i)=>candle(stock,t,step,offset+count-1-i));
 const lastBar=bars[count-1];
 const showDate=typeof step==='number' && lastBar.end-bars[0].start>=1440;
 const ticks=Math.min(count,Math.max(2,Math.min(6,Math.max(2,Math.floor(plot/(showDate?110:step==='month'?84:64))))));
 const date=(v:number)=>new Date((v+540)*60000).toISOString().slice(0,typeof step==='number'?16:10).replace('T',' ');
 const body=Math.max(1,plot/count*.65);
  const hi=Math.max(...bars.map(b=>b.high))*1.001,lo=Math.min(...bars.map(b=>b.low))*.999;
 const y=(n:number)=>10+(hi-n)/(hi-lo)*(h-78);
 const fmt=(n:number)=>stock.m==='KR'?Math.round(n).toLocaleString('ko-KR'):n.toFixed(2);
 return <><svg className="chart" ref={ref} tabIndex={0}
 onPointerDown={panStart} onPointerMove={panMove} onPointerUp={panEnd}
 onPointerCancel={panEnd} onLostPointerCapture={panEnd}
 onKeyDown={e=>{
   if(!['ArrowLeft','ArrowRight','End'].includes(e.key))return;
   e.preventDefault();
   const delta=Math.max(1,Math.round(count/5));
   setRange({count,offset:e.key==='End'?0:clamp(offset+(e.key==='ArrowLeft'?delta:-delta),count)});
 }} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={stock.name+' '+intervalLabel(step)+' 모의 캔들 및 거래량 차트 '+count+'개'}>{[0,1,2,3,4].map(i=><g key={i}><path d={'M0 '+(10+i*(h-78)/4)+'h'+plot} stroke="var(--grid)" strokeDasharray="3 5"/>{Math.abs(10+i*(h-78)/4-y(lastBar.close))>16&&<text x={plot+6} y={14+i*(h-78)/4}>{fmt(hi-(hi-lo)*i/4)}</text>}</g>)}{bars.map((b,i)=>{const x=(i+.5)*plot/count,color=b.close>=b.open?'var(--rise)':'var(--fall)';return <g key={i} fill={color}><title>{date(b.start)} · 시가 {fmt(b.open)} · 고가 {fmt(b.high)} · 저가 {fmt(b.low)} · 종가 {fmt(b.close)}</title><path d={'M'+x+' '+y(b.high)+'V'+y(b.low)} stroke={color}/><rect x={x-body/2} y={Math.min(y(b.open),y(b.close))} width={body} height={Math.max(1.5,Math.abs(y(b.close)-y(b.open)))}/><rect opacity=".44" x={x-body/2} y={h-20-b.vol} width={body} height={b.vol}/></g>})}<line x1="0" x2={plot} y1={y(lastBar.close)} y2={y(lastBar.close)} stroke="var(--lime)" strokeDasharray="3 4"/><rect x={plot+2} y={y(lastBar.close)-9} width="67" height="19" rx="3" fill="#b7ed76"/><text x={plot+35} y={y(lastBar.close)+4} textAnchor="middle" style={{fill:'#142114'}}>{fmt(lastBar.close)}</text>{Array.from({length:ticks},(_,k)=>{
 const i=Math.round(k*(count-1)/(ticks-1));
 return <text key={i} x={i*plot/(count-1)} y={h-3} textAnchor={k===ticks-1?'end':k===0?'start':'middle'}>{showDate?date(bars[i].start).slice(5):tickLabel(bars[i].start,step)}</text>
 })}</svg>
 <div className="zoomline">
  <div className="range"><span>{date(bars[0].start)} – {date(lastBar.end)}</span><span className="wheelhint">드래그 이동 · 휠 확대/축소</span></div>
  <div className="zoomtools">
   <button className="latest" disabled={!offset} onClick={()=>setRange({count,offset:0})}>최신</button>
   <button title="축소" aria-label="차트 축소" disabled={count>=max} onClick={()=>zoom(false)}><Minus size={15}/></button>
   <span aria-live="polite">{count}개 봉</span>
   <button title="확대" aria-label="차트 확대" disabled={count<=min} onClick={()=>zoom(true)}><Plus size={15}/></button>
   <button title="최신 시점으로 초기화" aria-label="차트 초기화" onClick={()=>setRange({count:initial,offset:0})}><RotateCcw size={14}/></button>
  </div>
 </div></>
}
