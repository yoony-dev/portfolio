import {readAccount} from '../../../lib/account';
export const dynamic='force-dynamic';
export async function GET(){return Response.json((await readAccount()).account,{headers:{'Cache-Control':'no-store'}})}
