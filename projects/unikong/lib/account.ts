import {env} from 'cloudflare:workers';
import {initial,type Account} from './market';
export async function readAccount(){
 const row=await env.DB!.prepare("SELECT data,revision FROM accounts WHERE id='paper'").first<{data:string,revision:number}>();
 return {account:row?JSON.parse(row.data) as Account:initial(),revision:row?.revision??0};
}
export async function commit(account:Account,revision:number){
 const query=revision===0?env.DB!.prepare("INSERT OR IGNORE INTO accounts (id,data,revision) VALUES ('paper',?,1)").bind(JSON.stringify(account)):env.DB!.prepare("UPDATE accounts SET data=?, revision=revision+1 WHERE id='paper' AND revision=?").bind(JSON.stringify(account),revision);
 return (await query.run()).meta.changes===1;
}
