import {publicClient} from '@/lib/cms/public';
import {parseDocument} from '@/lib/cms/document-validation';
import {resourceDownloadName,resourceFormat} from '@/lib/cms/resource-file';
const missing=()=>new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
/** The file of a published resource or Board piece: PDFs open in the browser, other formats download. */
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const kind=/^cms-(resource|board)-[0-9a-f-]{36}$/i.exec(slug)?.[1]?.toLowerCase() as 'resource'|'board'|undefined;if(!kind)return missing();
 const client=publicClient();if(!client)return missing();
 const {data}=await client.from('site_posts').select('body').eq('slug',slug).eq('category',`cms:${kind}`).eq('status','published').maybeSingle();const document=data?parseDocument(kind,data.body):null;
 const file=document&&'objectPath' in document.data?document.data.objectPath:undefined;if(!document||!file)return missing();
 const title='title' in document.data?String(document.data.title??''):'';
 const signed=await client.storage.from('site-resources').createSignedUrl(file,300,resourceFormat(file)?.inline?undefined:{download:resourceDownloadName(title,file)});if(signed.error)return missing();
 return new Response(null,{status:307,headers:{Location:signed.data.signedUrl,'Cache-Control':'no-store'}});
}
