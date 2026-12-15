'use client';
import CodeBackdrop from "./CodeBackdrop";
import {useState,useEffect,useRef} from 'react';
import {Bookmark,Search,LayoutGrid,List,X,Moon,Sun,Plus,FolderOpen,CodeXml,ExternalLink} from 'lucide-react';
import {samples,categories,links,type Project} from '../lib/projects';
const covers=['trade','write','ui'];
export default function Home(){
 const [items,setItems]=useState<Project[]>(samples),[view,setView]=useState('전체 프로젝트'),[query,setQuery]=useState(''),[list,setList]=useState(false),[draft,setDraft]=useState<Project|null>(null),[detail,setDetail]=useState<Project|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[ready,setReady]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 function load(){
   try{const saved=localStorage.getItem('yoony-projects-v2');if(saved)setItems(JSON.parse(saved));setReady(true);setError('')}
   catch{setError('이 브라우저에서 저장한 목록을 불러오지 못했습니다.')}
 }
 useEffect(()=>{void load()},[]);
 useEffect(()=>{if(draft||detail){if(!dialog.current?.open)dialog.current?.showModal()}else dialog.current?.close()},[draft,detail]);
 function close(){setDraft(null);setDetail(null)}
 function select(v:string){setView(v);setQuery('')}
 function save(p:Project,finish=true){
   if(busy||!ready)return;
   setBusy(true);
   try{
     const next=p.deleted?items.filter(x=>x.id!==p.id):items.some(x=>x.id===p.id)?items.map(x=>x.id===p.id?p:x):[p,...items];
     localStorage.setItem('yoony-projects-v2',JSON.stringify(next));setItems(next);setError('');if(finish)close()
   }catch{setError('브라우저에 저장할 수 없습니다. 저장 공간을 확인해 주세요.')}finally{setBusy(false)}
 }
 function add(){setDraft({id:crypto.randomUUID(),date:new Date().toLocaleDateString('sv-SE'),title:'',summary:'',category:categories.includes(view)?view:categories[0],tags:'',solution:'',role:'',favorite:false,cover:Math.max(0,categories.indexOf(view))})}
 
 const shown=items.filter(p=>(view==='전체 프로젝트'||(view==='즐겨찾기'?p.favorite:p.category===view))&&[p.title,p.tags,p.summary].join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date));

 const [dark,setDark]=useState(false);
 useEffect(()=>{try{setDark(localStorage.getItem('folio-theme')==='dark')}catch{}},[]);
 function toggle(){setDark(!dark);try{localStorage.setItem('folio-theme',dark?'light':'dark')}catch{}}
 return <div className={dark?'site dark':'site'}>
 <CodeBackdrop/><header><div className="wrap top"><div className="brand"><span><CodeXml size={24}/></span>Yoony<span className="dot">.</span></div>
 <a className="github" href="https://github.com/yoony-dev" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true"><path d="M12 .7a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2.14c-3.21.7-3.89-1.36-3.89-1.36-.52-1.34-1.28-1.7-1.28-1.7-1.05-.72.08-.71.08-.71 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.41-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.51-1.47.11-3.06 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.77.12 3.06.74.81 1.18 1.84 1.18 3.1 0 4.42-2.7 5.4-5.27 5.68.42.36.79 1.06.79 2.14v3.18c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .7Z"/></svg>GitHub</a>
 <button className="mode" onClick={toggle} aria-label={dark?'화이트 모드로 전환':'다크 모드로 전환'} title={dark?'화이트 모드':'다크 모드'}>{dark?<Sun/>:<Moon/>}</button></div></header>
 <main className="wrap"><section className="hero"><div><div className="eyebrow">DEVELOPER PORTFOLIO</div><h1><span>Yoony</span>의 포트폴리오<span>.</span></h1><p>일상의 불편을 웹 서비스로 풀어가는 개발자 Yoony입니다.</p></div><CodeBackdrop hero/></section>
 <section className="bar"><h2>프로젝트 <small>{items.length}</small></h2>
 <div className="tools"><label className="search"><Search size={17}/><input type="search" aria-label="프로젝트 검색" placeholder="프로젝트 검색" value={query} onChange={e=>setQuery(e.target.value)}/></label>
 <button title="즐겨찾기만 보기" aria-label="즐겨찾기만 보기" aria-pressed={view==='즐겨찾기'} onClick={()=>select(view==='즐겨찾기'?'전체 프로젝트':'즐겨찾기')}><Bookmark/></button>
 <button title={list?'카드 보기':'목록 보기'} aria-label={list?'카드 보기':'목록 보기'} onClick={()=>setList(!list)}>{list?<LayoutGrid/>:<List/>}</button>
 <button className="primary" aria-label="내 브라우저에 프로젝트 추가" title="내 브라우저에 프로젝트 추가" onClick={add} disabled={!ready}><Plus/></button></div></section>
 {error&&<p role="alert">{error} {!ready&&<button onClick={load}>다시 시도</button>}</p>}
 <div className={'cards '+(list?'asList':'')}>{shown.map(p=><article key={p.id}>
 <div className={'cover c'+p.cover}><img src={'/'+covers[p.cover]+'.svg'} alt=""/></div>
 <button className="mark" disabled={busy||!ready} aria-label={p.title+' 즐겨찾기'} aria-pressed={p.favorite} onClick={()=>save({...p,favorite:!p.favorite},false)}><Bookmark fill={p.favorite?'currentColor':'none'}/></button>
 <div className="body"><div className="row"><h3><button onClick={()=>setDetail(p)}>{p.title}</button></h3>
 {links[p.id]&&<a target="_blank" rel="noopener noreferrer" href={links[p.id]} aria-label={p.title+' 사이트 열기'}>사이트 보기 <ExternalLink size={15}/></a>}</div><p>{p.summary}</p>
 <div className="tags">{p.tags.split(',').map(t=>t.trim()).filter(Boolean).map((t,i)=><span key={i}>{t}</span>)}</div></div></article>)}</div>
 {!shown.length&&<div className="empty"><FolderOpen/><p>{query?'검색 결과가 없습니다.':view==='즐겨찾기'?'즐겨찾기한 프로젝트가 없습니다.':'등록된 프로젝트가 없습니다.'}</p></div>}
 <footer>© Yoony Dev</footer>
 <dialog ref={dialog} onCancel={close}><button className="close" aria-label="닫기" onClick={close}><X size={20}/></button>{draft?<form onSubmit={e=>{e.preventDefault();void save(draft)}}><div className="eyebrow">PROJECT EDITOR</div><h2>프로젝트 {items.some(x=>x.id===draft.id)?'수정':'추가'}</h2>{(['title','summary','tags','role','solution'] as const).map((k,i)=><label key={k}>{['프로젝트명','프로젝트 소개','키워드','담당 역할','개발 배경'][i]}{k==='solution'||k==='summary'?<textarea value={draft[k]} onChange={e=>setDraft({...draft,[k]:e.target.value})}/>:<input required={k==='title'} pattern={k==='title'?'.*\\S.*':undefined} placeholder={k==='tags'?'쉼표로 구분해 입력하세요':''} value={draft[k]} onChange={e=>setDraft({...draft,[k]:e.target.value})}/>}</label>)}<label>카테고리<select value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value,cover:categories.indexOf(e.target.value)})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label>{error&&<p role="alert">{error}</p>}<button className="primary" disabled={busy}>이 브라우저에 저장</button></form>:detail&&<><div className="eyebrow">{detail.category}</div><h2>{detail.title}</h2><p>{detail.summary}</p>{[['키워드',detail.tags],['담당 역할',detail.role],['개발 배경',detail.solution],['등록일',detail.date]].filter(([,b])=>b).map(([a,b])=><section key={a}><strong>{a}</strong><p>{b||'아직 기록이 없습니다.'}</p></section>)}{error&&<p role="alert">{error}</p>}<div className="actions">{links[detail.id]&&<a href={links[detail.id]} target="_blank" rel="noopener noreferrer">사이트 보기 <ExternalLink size={16}/></a>}<button disabled={busy} onClick={()=>{if(confirm('이 프로젝트를 이 브라우저에서 삭제할까요?'))void save({...detail,deleted:true})}}>삭제</button><button className="primary" disabled={busy} onClick={()=>setDraft({...detail})}>수정하기</button></div></>}</dialog></main></div>
}
