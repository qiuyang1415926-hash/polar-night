import {publicClient} from '@/lib/cms/public';
import {parseDocument} from '@/lib/cms/document-validation';
import {resourceDownloadName,resourceFormat} from '@/lib/cms/resource-file';
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;if(!/^cms-resource-[0-9a-f-]{36}$/i.test(slug))return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});const client=publicClient();if(!client)return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
 const {data}=await client.from('site_posts').select('body').eq('slug',slug).eq('category','cms:resource').eq('status','published').maybeSingle();const document=data?parseDocument('resource',data.body):null;
 if(!document||!('objectPath' in document.data)||!document.data.objectPath)return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
 const signed=await client.storage.from('site-resources').createSignedUrl(document.data.objectPath,300,resourceFormat(document.data.objectPath)?.inline?undefined:{download:resourceDownloadName(String(document.data.title??''),document.data.objectPath)});if(signed.error)return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
 return new Response(null,{status:307,headers:{Location:signed.data.signedUrl,'Cache-Control':'no-store'}});
}
