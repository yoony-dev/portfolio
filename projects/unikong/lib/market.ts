export const stocks=[
 {s:'005930',name:'삼성전자',m:'KR',base:173000,logo:'S',color:'#1746b1'},
 {s:'000660',name:'SK하이닉스',m:'KR',base:850000,logo:'SK',color:'#bd492e'},
 {s:'001440',name:'대한전선',m:'KR',base:41500,logo:'DH',color:'#297858'},
 {s:'139480',name:'이마트',m:'KR',base:63000,logo:'e',color:'#bd8d13'},
 {s:'TSLA',name:'테슬라',m:'US',base:375,logo:'T',color:'#bc3747'},
 {s:'NVDA',name:'엔비디아',m:'US',base:187,logo:'N',color:'#537d22'},
 {s:'AAPL',name:'애플',m:'US',base:241,logo:'A',color:'#5d6874'},
 {s:'MSFT',name:'마이크로소프트',m:'US',base:478,logo:'M',color:'#396698'},
 // Additional mock instruments. Keep the original order for deterministic quotes.
 {s:'005380',name:'현대차',m:'KR',base:310000,logo:'H',color:'#205598'},
 {s:'000270',name:'기아',m:'KR',base:130000,logo:'K',color:'#495467'},
 {s:'035420',name:'NAVER',m:'KR',base:225000,logo:'N',color:'#008854'},
 {s:'035720',name:'카카오',m:'KR',base:54500,logo:'K',color:'#996d0a'},
 {s:'009830',name:'한화솔루션',m:'KR',base:37000,logo:'H',color:'#c05a21'},
 {s:'001430',name:'세아베스틸지주',m:'KR',base:44000,logo:'S',color:'#427889'},
 {s:'071970',name:'HD현대마린엔진',m:'KR',base:66000,logo:'HD',color:'#177552'},
 {s:'083450',name:'GST',m:'KR',base:28000,logo:'G',color:'#396698'},
 {s:'204320',name:'HL만도',m:'KR',base:62000,logo:'HL',color:'#135d8c'},
 {s:'950160',name:'코오롱티슈진',m:'KR',base:68500,logo:'K',color:'#7861aa'},
 {s:'042660',name:'한화오션',m:'KR',base:124000,logo:'H',color:'#bf5320'},
 {s:'AMZN',name:'아마존',m:'US',base:219,logo:'a',color:'#a86409'},
 {s:'GOOGL',name:'알파벳 A',m:'US',base:305,logo:'G',color:'#3564ba'},
 {s:'META',name:'메타',m:'US',base:625,logo:'M',color:'#1865bf'},
 {s:'AMD',name:'AMD',m:'US',base:216,logo:'A',color:'#a53732'},
 {s:'AVGO',name:'브로드컴',m:'US',base:355,logo:'B',color:'#be3541'},
 {s:'NFLX',name:'넷플릭스',m:'US',base:105,logo:'N',color:'#bb2334'},
 {s:'PLTR',name:'팔란티어',m:'US',base:159,logo:'P',color:'#566779'},
 {s:'INTC',name:'인텔',m:'US',base:42,logo:'i',color:'#1867b0'},
 {s:'MU',name:'마이크론',m:'US',base:261,logo:'M',color:'#385ea6'},
 {s:'KO',name:'코카콜라',m:'US',base:71,logo:'C',color:'#bc3747'},
 {s:'JPM',name:'JP모건',m:'US',base:305,logo:'J',color:'#41607a'}
] as const;
export type Stock=typeof stocks[number];
export type Side='buy'|'sell';
export type Order={id:string,s:string,side:Side,qty:number,price:number,time:number};
export type Position={qty:number,cost:number};
export type Account={cash:{KR:number,US:number},positions:Record<string,Position>,history:Order[]};
export function initial():Account{return {cash:{KR:10000000,US:10000},positions:{},history:[]}}
export function quote(st:Stock,minute:number){
 const seed=stocks.indexOf(st)*37, t=minute+seed;
 const noise=Math.sin(t*17.931)*.0018+Math.sin(t*.93)*.0017;
 const value=st.base*(1+Math.sin(t*.023)*.014+Math.sin(t*.134)*.006+Math.sin(t*.42)*.003+noise);
 const step=st.m==='KR'?50:.01;
 return Math.round(Math.round(value/step)*step*100)/100;
}
export function money(st:Pick<Stock,'m'>,n:number){return st.m==='KR'?Math.round(n).toLocaleString('ko-KR')+'원':'$'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
export function change(st:Stock,t:number){return (quote(st,t)/quote(st,t-1440)-1)*100}
export function fillPaper(a:Account,st:Stock,side:Side,qty:number,id:string,time:number):Account{
 if(!Number.isSafeInteger(qty)||qty<1||qty>1000000)throw Error('수량은 1~1,000,000주 사이의 정수로 입력하세요.');
 const price=quote(st,Math.floor(time/60000)),total=Math.round(price*qty*100)/100;
 const pos=a.positions[st.s]??{qty:0,cost:0};
 if(side==='buy'&&a.cash[st.m]<total)throw Error('주문 가능 금액이 부족합니다.');
 if(side==='sell'&&pos.qty<qty)throw Error('보유 수량이 부족합니다.');
 const positions={...a.positions},remaining=pos.qty+(side==='buy'?qty:-qty);
 if(remaining)positions[st.s]={qty:remaining,cost:side==='buy'?pos.cost+total:pos.cost*(remaining/pos.qty)};else delete positions[st.s];
 return {cash:{...a.cash,[st.m]:Math.round((a.cash[st.m]+(side==='buy'?-total:total))*100)/100},positions,history:[{id,s:st.s,side,qty,price,time},...a.history]};
}
