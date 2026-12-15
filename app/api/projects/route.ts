import {samples} from '../../../lib/projects';
export function GET(){return Response.json(samples)}
export function POST(){return new Response(null,{status:405,headers:{Allow:'GET'}})}
