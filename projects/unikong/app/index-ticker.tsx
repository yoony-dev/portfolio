import {useEffect,useState} from 'react';
import {ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react';

const series=[
 ['코스피',3200],['코스닥',840],['나스닥',21200],['S&P 500',6320],['다우존스',44300]
] as const;
const format=(value:number)=>value.toLocaleString('ko-KR',{minimumFractionDigits:2,maximumFractionDigits:2});

export default function IndexTicker({minute}:{minute:number}){
 const [index,setIndex]=useState(0);
 const [paused,setPaused]=useState(false);
 useEffect(()=>{
   if(paused)return;
   const timer=setInterval(()=>setIndex(n=>(n+1)%series.length),2000);
   return ()=>clearInterval(timer);
 },[paused]);
 const [label,base]=series[index];
 // Illustrative index path, independent of external feeds and account data.
 const values=Array.from({length:25},(_,i)=>{
   const x=minute-(24-i)*60+index*391;
   return base*(1+.012*Math.sin(x*.002)+.004*Math.sin(x*.0151)+.0015*Math.cos(x*.073));
 });
 const value=values[24],diff=(value/values[0]-1)*100;
 const low=Math.min(...values),spread=Math.max(...values)-low||1;
 function move(direction:number){
   setIndex(n=>(n+direction+series.length)%series.length);
   setPaused(true);
 }
 const toggleLabel=paused?'지수 자동 넘김 재생':'지수 자동 넘김 일시정지';
 return <section className="ticker" aria-label="모의 시장 지수 · 24시간 등락률">
  <small>모의 지수</small>
  <button aria-label="이전 지수" onClick={()=>move(-1)}><ChevronLeft/></button>
  <div className="indexclip" title="모의 지수 · 24시간 대비">
   <div key={index} className="indexslide">
    <b>{label}</b><strong>{format(value)}</strong>
    <span className={diff>=0?'up':'down'}>{diff>=0?'+':''}{diff.toFixed(2)}%</span>
    <svg className={diff>=0?'up':'down'} viewBox="0 0 62 22" aria-hidden="true"><polyline fill="none" stroke="currentColor" strokeWidth="1.7" points={values.map((v,i)=>[1+i*2.5,20-18*(v-low)/spread].join(',')).join(' ')}/></svg>
   </div>
  </div>
  <button aria-label="다음 지수" onClick={()=>move(1)}><ChevronRight/></button>
  <button aria-label={toggleLabel} title={toggleLabel} onClick={()=>setPaused(v=>!v)}>{paused?<Play/>:<Pause/>}</button>
 </section>
}
