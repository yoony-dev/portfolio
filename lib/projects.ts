export type Project = {id:string,title:string,summary:string,category:string,tags:string,role:string,solution:string,date:string,favorite:boolean,cover:number,deleted?:boolean};
export const categories=['금융','콘텐츠','웹 서비스'];
export const links: Record<string,string>={
 unicorn:'https://yoon-market-desk.hale-cedar-8895.chatgpt.site',
 pickgle:'https://pickgle.hale-cedar-8895.chatgpt.site'
};
export const samples:Project[]=[
 {id:'unicorn',title:'유니콩',summary:'주가 차트를 보며 가상 자금으로 매수와 매도를 연습하는 주식 모의 매매 프로그램입니다.',category:'금융',tags:'모의 투자, 주식 차트, 매매 시뮬레이션',role:'기획 및 개발',solution:'실제 투자금 없이 주식 주문 과정을 연습할 수 있도록 만든 프로젝트입니다.',date:'',favorite:false,cover:0},
 {id:'pickgle',title:'픽글',summary:'쿠팡파트너스 상품 링크를 바탕으로 네이버 블로그 제목과 본문 초안을 만드는 글쓰기 자동화 도구입니다.',category:'콘텐츠',tags:'블로그 자동화, 콘텐츠 작성, 쿠팡파트너스',role:'기획 및 개발',solution:'상품을 소개할 때마다 반복되는 제목과 본문 작성을 줄이기 위해 링크 입력부터 초안 작성까지 한 화면에 구성했습니다.',date:'',favorite:false,cover:1}
];
