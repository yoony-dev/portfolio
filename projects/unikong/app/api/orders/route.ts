import {readAccount,commit} from '../../../lib/account';
import {stocks,fillPaper} from '../../../lib/market';
export async function POST(req:Request){
 const input=await req.json() as {s:string,side:'buy'|'sell',qty:number,id:string},st=stocks.find(x=>x.s===input.s);
 if(!st || !['buy','sell'].includes(input.side)||!Number.isSafeInteger(input.qty)||typeof input.id!=='string'||input.id.length>100||!input.id)return Response.json({error:'주문 정보를 확인하세요.'},{status:400});
 for(let retry=0;retry<4;retry++){
 const {account,revision}=await readAccount();
 if(account.history.some(x=>x.id===input.id))return Response.json(account);
 let next;try{next=fillPaper(account,st,input.side,input.qty,input.id,Date.now())}catch(e){return Response.json({error:(e as Error).message},{status:400})}
 if(await commit(next,revision))return Response.json(next);
 }
 return Response.json({error:'주문이 겹쳤습니다. 다시 시도하세요.'},{status:409});
}
