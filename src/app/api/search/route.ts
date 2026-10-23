import {getSiteIndex,searchIndex} from "@/lib/cms/site-index";
import {requireMemberApi} from "@/lib/auth/member";
import {fail} from "@/lib/cms/http";
export async function GET(request:Request){try{await requireMemberApi();}catch(error){return fail(error);}const query=new URL(request.url).searchParams.get('q')?.trim()??'';if(!query||query.length>80)return Response.json({items:[],total:0},{headers:{'Cache-Control':'no-store'}});try{const matches=searchIndex(await getSiteIndex(),query);return Response.json({items:matches.slice(0,50),total:matches.length},{headers:{'Cache-Control':'no-store'}});}catch{return Response.json({error:'搜索暂时不可用，请稍后重试。'},{status:503});}}
