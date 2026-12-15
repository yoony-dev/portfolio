import {useEffect,useState} from 'react';
import {Star,ChartNoAxesColumn,ChevronDown,History} from 'lucide-react';
import {stocks,quote,change,money,type Stock} from '../lib/market';
import {dailyFlows} from '../lib/flows';

const labels=['개인','외국인','기관'];
const fmt=(n:number)=>n.toLocaleString('ko-KR');
const tone=(n:number)=>n>0?'up':n<0?'down':'';
const signed=(n:number)=>(n>0?'+':'')+fmt(n);
export function FlowPanel({stock,t}:{stock:Stock,t:number}){
 const [period,setPeriod]=useState(1);
 const daily=dailyFlows(stock,t,period);
 const totals=labels.map((label,i)=>{
   const buy=daily.reduce((n,d)=>n+d.rows[i].buy,0);
   const sell=daily.reduce((n,d)=>n+d.rows[i].sell,0);
   return {label,buy,sell,net:buy-sell};
 });
 const max=Math.max(1,...totals.map(r=>Math.abs(r.net)));
 return <section className="panel flow">
  <div className="panelhead"><h2><ChartNoAxesColumn/>투자자별 수급</h2><span className="tiny">모의 데이터</span></div>
  <div className="flowtools"><strong>{stock.name}</strong><div className="pills">{[1,5,20].map(n=><button key={n} aria-pressed={n===period} className={n===period?'sel':''} onClick={()=>setPeriod(n)}>{n}일</button>)}</div></div>
  <div className="flowinfo"><span>{t?((period>1?daily[period-1].date+' – ':'')+daily[0].date):'—'} · 누적 수량(주)</span><span><b className="down">순매도</b> / <b className="up">순매수</b></span></div>
  <div className="flows">
    <div className="flowrow labels"><span>주체</span><span>매수</span><span>매도</span><span>순매수</span><span className="axislabel">매도세　│　매수세</span></div>
    {totals.map(({label,buy,sell,net})=><div className="flowrow" key={label}>
      <strong>{label}</strong><span>{fmt(buy)}</span><span>{fmt(sell)}</span><strong className={tone(net)}>{signed(net)}</strong>
      <span className={'track '+tone(net)} aria-hidden="true"><i style={{width:Math.abs(net)/max*50+'%',...(net<0?{right:'50%'}:{left:'50%'})}}/></span>
    </div>)}
  </div>
  <div className="flowfoot">평일 기준 모의 수급입니다. 실제 거래와 공휴일은 반영하지 않습니다.</div>
  {period>1&&<details key={stock.s+period}><summary>일별 순매수 <ChevronDown size={14}/></summary><div className="tablewrap"><table><thead><tr><th>날짜</th>{labels.map(l=><th key={l}>{l}</th>)}</tr></thead><tbody>{daily.map(d=><tr key={d.date}><td>{d.date}</td>{d.rows.map((v,i)=><td key={i} className={tone(v.buy-v.sell)}>{signed(v.buy-v.sell)}</td>)}</tr>)}</tbody></table></div></details>}
 </section>
}
function readList(key:string){
 try{
  const items:unknown=JSON.parse(localStorage.getItem(key)||'[]');
  if(Array.isArray(items))return [...new Set<string>(items.filter(id=>stocks.some(s=>s.s===id)))];
 }catch{}
 return [];
}
export function useWatch(stock:Stock){
 const [ids,setIds]=useState<string[]>([]);
 const [recent,setRecent]=useState<string[]>([]);
 const [warning,setWarning]=useState(false);
 useEffect(()=>{setIds(readList('yk-stars'));setRecent(readList('yk-recent'))},[]);
 function save(key:string,next:string[]){
   try{localStorage.setItem(key,JSON.stringify(next))}catch{setWarning(true)}
 }
 function visit(s:Stock){
   const next=[stock.s,...recent.filter(id=>id!==stock.s&&id!==s.s)].filter(id=>id!==s.s).slice(0,4);
   setRecent(next);save('yk-recent',next);
 }
 function star(s:Stock,caption=false){
   const active=ids.includes(s.s);
   const label=s.name+' 즐겨찾기 '+(active?'해제':'추가');
   return <button className="star" aria-label={label} title={label} aria-pressed={active} onClick={()=>{
      const next=active?ids.filter(x=>x!==s.s):[s.s,...ids];
      setIds(next);save('yk-stars',next);
   }}><Star size={16} fill={active?'currentColor':'none'}/>{caption&&label}</button>
 }
 return {ids,recent,warning,visit,star};
}
function Spark({s,t}:{s:Stock,t:number}){
 const values=Array.from({length:36},(_,i)=>quote(s,t-(35-i)*5));
 const low=Math.min(...values),range=Math.max(...values)-low||1;
 return <svg aria-hidden="true" className="spark" viewBox="0 0 72 26"><polyline fill="none" stroke="currentColor" strokeWidth="1.5" points={values.map((v,i)=>[1+i*2,24-(v-low)/range*22].join(',')).join(' ')}/></svg>
}
export function WatchPanel({watch,stock,t,choose}:{watch:ReturnType<typeof useWatch>,stock:Stock,t:number,choose:(s:Stock)=>void}){
 const [history,setHistory]=useState(false);
 const list=history?watch.recent.filter(id=>id!==stock.s):watch.ids;
 return <section className="panel watch">
 <div className="panelhead">{[false,true].map(h=><button key={String(h)} aria-pressed={history===h} onClick={()=>setHistory(h)}>{h?<><History size={16}/>최근 본 종목</>:<><Star size={16}/>즐겨찾기 <span className="badge">{watch.ids.length}</span></>}</button>)}</div>
 {!list.length&&<div className="empty">{history?<small>다른 종목을 선택하면 이전 종목이 표시됩니다.</small>:<><small>별표로 관심 종목을 모아 보세요.</small><div className="addstar">{watch.star(stock,true)}</div></>}</div>}
 {list.map(id=>{
  const s=stocks.find(x=>x.s===id)!,pct=change(s,t);
  return <div key={id} className={'watchrow '+(stock.s===id?'active':'')}>{watch.star(s)}
    <button className="jump" onClick={()=>choose(s)}><span className="stockname">{s.name}<small>{s.s}</small></span><span className={tone(pct)}><Spark s={s} t={t}/></span><span className="stockprice">{money(s,quote(s,t))}<small className={tone(pct)}>{pct>0?'+':''}{pct.toFixed(2)}%</small></span></button></div>
 })}
 <div className="watchnote">{watch.warning?'저장 공간을 사용할 수 없어 현재 화면에만 유지됩니다.':'이 브라우저에 저장 · 등락률은 24시간 기준'}</div>
 </section>
}
