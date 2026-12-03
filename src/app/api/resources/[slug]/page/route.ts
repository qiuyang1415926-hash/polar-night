import {publicClient} from '@/lib/cms/public';
import {parseDocument} from '@/lib/cms/document-validation';
import {resourceFormat} from '@/lib/cms/resource-file';
import {resourcePageResponse} from '@/lib/cms/resource-page';

/* A published HTML resource as a sandboxed web page (see resourcePageResponse). */
const missing=()=>new Response('Not found',{status:404,headers:{'Cache-Control':'no-store'}});

export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const kind=/^cms-(resource|board)-[0-9a-f-]{36}$/i.exec(slug)?.[1]?.toLowerCase() as 'resource'|'board'|undefined;if(!kind)return missing();
 const client=publicClient();if(!client)return missing();
 const {data}=await client.from('site_posts').select('body').eq('slug',slug).eq('category',`cms:${kind}`).eq('status','published').maybeSingle();const document=data?parseDocument(kind,data.body):null;
 const file=document&&'objectPath' in document.data?document.data.objectPath:undefined;if(!file||!resourceFormat(file)?.page)return missing();
 const stored=await client.storage.from('site-resources').download(file);if(stored.error||!stored.data)return missing();
 return resourcePageResponse(await stored.data.text(),'public, max-age=0, s-maxage=300, stale-while-revalidate=86400');
}
