'use client';
import {useEffect,useState,useRef} from 'react';
import {Sun,Moon,ChartCandlestick,Wallet,History,ChevronDown,Clock3,Layers3,ArrowDownUp,Search,Globe2,BriefcaseBusiness,Coins,Banknote,Check,PanelTop,RotateCw} from 'lucide-react';
import {stocks,change,quote,initial,money,type Stock,type Side,type Account} from '../lib/market';
import {FlowPanel,WatchPanel,useWatch} from './insights';
import Chart from './chart';
import IndexTicker from './index-ticker';
import {intervals,intervalLabel,type Interval} from '../lib/candles';
const tabs=['매매','보유 종목','거래 내역'];
export default function Home(){
 const [light,setLight]=useState(false);
 useEffect(()=>{try{setLight(localStorage.getItem('yunikong-theme')==='light')}catch{}},[]);
 function switchTheme(){
   setLight(!light);
   try{localStorage.setItem('yunikong-theme',light?'dark':'light')}catch{}
 }
 const themeLabel=light?'다크 모드로 전환':'화이트 모드로 전환';
 const [tab,setTab]=useState(0),[stock,setStock]=useState<Stock>(stocks[0]),[market,setMarket]=useState('KR'),[search,setSearch]=useState(''),[step,setStep]=useState<Interval>(1),[side,setSide]=useState<Side>('buy'),[qty,setQty]=useState('1'),[account,setAccount]=useState<Account>(initial()),[t,setTime]=useState(0),[error,setError]=useState(''),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[ready,setReady]=useState(false);
 const pending=useRef<{key:string,id:string}|null>(null),ordering=useRef(false);
 async function load(){try{const r=await fetch('/api/account',{cache:'no-store'});if(!r.ok)throw Error();setAccount(await r.json());setReady(true);setError('')}catch{setError('계좌를 불러오지 못했습니다. 다시 시도해 주세요.')}}
 useEffect(()=>{void load();const tick=()=>setTime(Math.floor(Date.now()/60000));tick();const timer=setInterval(tick,1000);return ()=>clearInterval(timer)},[]);
 const p=quote(stock,t),pct=change(stock,t),units=Number(qty),position=account.positions[stock.s],available=side==='buy'?Math.floor((account.cash[stock.m]+.000001)/p):position?.qty??0;
 const pos=stocks.filter(s=>account.positions[s.s]?.qty>0);
 const watch=useWatch(stock);
 const groups=[['KR','국내 주식'],['US','미국 주식'],['held','보유 종목']];
 const group=market==='held'?pos:stocks.filter(s=>s.m===market);
 const query=search.trim().toLowerCase();
 const visible=group.filter(s=>(s.name+' '+s.s+(s.s==='035420'?' 네이버':'')).toLowerCase().includes(query));

 function select(s:Stock,keepGroup=false){if(s.s!==stock.s)watch.visit(s);setStock(s);if(!keepGroup){setMarket(s.m);setSearch('')}setQty('1');setMsg('')}
 async function order(){
 if(ordering.current||!ready)return;ordering.current=true;setBusy(true);setMsg('');
 const key=[stock.s,side,qty].join('-');if(pending.current?.key!==key)pending.current={key,id:crypto.randomUUID()};
 try{const r=await fetch('/api/orders',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({s:stock.s,side,qty:units,id:pending.current.id})});const result=await r.json() as Account|{error:string};if(!r.ok||'error' in result){setMsg(('error' in result&&result.error)||'주문을 처리하지 못했습니다.');pending.current=null;return}
 setAccount(result);pending.current=null;setMsg(stock.name+' '+qty+'주 모의 '+(side==='buy'?'매수':'매도')+' 체결');}
 catch{setMsg('체결 여부를 확인하지 못했습니다. 같은 주문으로 다시 시도하세요.')}finally{setBusy(false);ordering.current=false}}
 const stamp=t?new Date(t*60000).toLocaleString('sv-SE',{timeZone:'Asia/Seoul'}).slice(0,16).replaceAll('-','.'):'—';
 function table(isHistory:boolean){return <section className="panel"><div className="panelhead"><h2>{isHistory?<History/>:<BriefcaseBusiness/>}{isHistory?'거래 내역':'보유 종목'} <b className="badge">{isHistory?account.history.length:pos.length}</b></h2></div><div className="tablewrap"><table><thead><tr>{(isHistory?['체결 시각 (KST)','종목','구분','수량','체결가']:['종목','보유 수량','평균 매입가','평가손익']).map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{isHistory?account.history.map(o=>{const s=stocks.find(x=>x.s===o.s)!;return <tr key={o.id}><td>{new Date(o.time).toLocaleString('sv-SE',{timeZone:'Asia/Seoul'}).slice(0,16)}</td><td>{s.name}</td><td>{o.side==='buy'?'매수':'매도'}</td><td>{o.qty}주</td><td>{money(s,o.price)}</td></tr>}):pos.map(s=>{const b=account.positions[s.s],profit=quote(s,t)*b.qty-b.cost;return <tr key={s.s}><td><button className="link" onClick={()=>{select(s);setTab(0)}}>{s.name}</button></td><td>{b.qty}주</td><td>{money(s,b.cost/b.qty)}</td><td className={profit>=0?'up':'down'}>{money(s,profit)}</td></tr>})}</tbody></table></div>{!(isHistory?account.history.length:pos.length)&&<div className="empty"><span>{isHistory?<History/>:<Layers3/>}</span><strong>{isHistory?'아직 체결된 거래가 없습니다':'아직 보유한 종목이 없습니다'}</strong><small>모의 주문이 체결되면 여기에 표시됩니다.</small></div>}</section>}
 return <div className={light?'terminal light':'terminal'}><header><div className="top"><a href="/" className="brand" aria-label="UniKong"><i><img src="/favicon.svg" width="33" height="33" alt=""/></i>Uni<span>Kong</span></a><nav>{tabs.map((x,i)=>{const I=[PanelTop,Wallet,History][i];return <button key={x} className={i===tab?'current':''} onClick={()=>setTab(i)}><I size={16}/>{x}</button>})}</nav><IndexTicker minute={t}/><span className="time"><Clock3 size={13}/>{stamp} KST</span><span className="mode"><i/>모의투자</span><button className="theme" type="button" aria-label={themeLabel} title={themeLabel} onClick={switchTheme}>{light?<Moon size={17}/>:<Sun size={18}/>}</button></div></header><main>{tab!==0&&<div className="title"><h1>{tabs[tab]}</h1></div>}
 {error&&<div role="alert">{error} <button onClick={load}><RotateCw size={14}/> 다시 시도</button></div>}
 <div className="stats">{[['원화 주문 가능 금액',money(stocks[0],account.cash.KR),'KRW'],['달러 주문 가능 금액',money(stocks[4],account.cash.US),'USD'],['보유 종목',pos.length+'','종목'],['누적 체결',account.history.length+'','건']].map(([label,val,unit],i)=>{const I=[Banknote,Coins,BriefcaseBusiness,ArrowDownUp][i];return <div className="stat" key={label}><div><I size={15}/>{label}</div><strong>{i===0?val.replace('원',''):val}</strong><small>{unit}</small></div>})}</div>
 {tab!==0?table(tab===2):<div className="desk"><div className="column"><section className="panel chartpanel"><div className="panelhead"><h2><ChartCandlestick/>종목 차트</h2><span className="tiny">모의 시세</span></div><div className="instrument"><div className="identity"><span className="logo big" style={{background:stock.color}}>{stock.logo}</span><div><div className="stockheading"><h3>{stock.name}</h3>{watch.star(stock)}</div><small>{stock.s} <b>·</b> {stock.m==='KR'?'국내 주식':'미국 주식'}</small></div></div><div className="quote"><strong>{t?money(stock,p):'—'}</strong><span className={pct>=0?'up':'down'}>{pct>=0?'+':''}{pct.toFixed(2)}% <small>24시간 대비</small></span></div></div><div className="chartbar"><div className="pills intervals" role="group" aria-label="차트 간격">
 {intervals.map(n=><button key={n} className={step===n?'sel':''} aria-pressed={step===n} onClick={()=>setStep(n)}>{intervalLabel(n)}</button>)}
 </div></div><div className="chartbox">{t>0&&<Chart key={stock.s+':'+step} stock={stock} t={t} step={step}/>}</div></section><FlowPanel stock={stock} t={t}/>{table(false)}</div>
 <div className="column"><section className="panel explorer">
  <div className="panelhead"><h2><Globe2/>종목 탐색</h2><small aria-live="polite">{query?visible.length+' / ':''}{group.length} 종목</small></div>
  <div className="markets" role="group" aria-label="종목 분류">{groups.map(([id,name])=>
   <button key={id} aria-pressed={market===id} className={market===id?'selected':''} onClick={()=>{setMarket(id);setSearch('')}}>{name}</button>
  )}</div>
  <label className="search"><Search size={15}/><input type="search" aria-label="종목명 또는 코드 검색" value={search} onChange={e=>setSearch(e.target.value)} placeholder="종목명 또는 코드 검색"/></label>
  <div className="stocklist" key={market}>
   {visible.map(s=>{
    const ch=change(s,t),held=market==='held';
    return <div key={s.s} className="pickrow">{watch.star(s)}
      <button className={'stock '+(s.s===stock.s?'picked':'')} aria-pressed={s.s===stock.s} onClick={()=>select(s,true)} title={s.name+' · '+s.s}>
       <span className="logo" style={{background:s.color}}>{s.logo}</span>
       <span className="stockname">{s.name}<small>{held?account.positions[s.s].qty.toLocaleString('ko-KR')+'주':s.s}</small></span>
       <span className="stockprice">{t?money(s,quote(s,t)):'—'}</span>
       <span className={'move '+(ch>=0?'up':'down')}>{ch>=0?'+':''}{ch.toFixed(2)}%</span>
      </button>
    </div>
   })}
   {!group.length?<div className="empty"><strong>보유한 종목이 없습니다</strong><small>모의 매수한 국내·미국 주식이 여기에 표시됩니다.</small></div>:!visible.length&&<p className="noresult">검색 결과가 없습니다.</p>}
  </div>
 </section>
 <section className="panel"><div className="panelhead"><h2><ArrowDownUp/>모의 주문</h2><small>{stock.name}</small></div><div className="ticket"><div className="sides">{(['buy','sell'] as const).map(s=><button key={s} className={side===s?'selected':''} onClick={()=>{setSide(s);setMsg('')}}>{s==='buy'?'매수':'매도'}</button>)}</div><label>시장가 주문 수량<div className="qty"><input type="number" min="1" step="1" value={qty} onChange={e=>{setQty(e.target.value);setMsg('')}}/><span>주</span></div></label><div className="hint">주문 가능 {available.toLocaleString()}주</div><div className="total">예상 주문 금액 <b>{money(stock,Number.isFinite(units)&&units>0?units*p:0)}</b></div><button className="submit" disabled={busy||!ready||!Number.isSafeInteger(units)||units<1||units>available} onClick={order}>{busy?'처리 중…':'모의 '+(side==='buy'?'매수':'매도')}</button>{msg&&<p role="status">{msg}</p>}</div></section><WatchPanel watch={watch} stock={stock} t={t} choose={s=>{select(s);setSearch('');document.querySelector('.chartpanel')?.scrollIntoView({block:'nearest'})}}/></div></div>}
 <footer><span className="footbrand">UniKong</span> 가상 자금과 생성된 시세를 사용하는 모의투자 환경입니다.</footer></main></div>
}
