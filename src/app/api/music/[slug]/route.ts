import {publicClient} from '@/lib/cms/public';
import {parseDocument} from '@/lib/cms/document-validation';
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;if(!/^cms-music-[0-9a-f-]{36}$/i.test(slug))return new Response(null,{status:404});const client=publicClient();if(!client)return new Response(null,{status:404});
 const {data}=await client.from('site_posts').select('body').eq('slug',slug).eq('category','cms:music').eq('status','published').maybeSingle();const document=data?parseDocument('music',data.body):null;
 if(!document||!('objectPath' in document.data)||!document.data.objectPath)return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
 const signed=await client.storage.from('site-audio').createSignedUrl(document.data.objectPath,3600);if(signed.error)return new Response(null,{status:404});
 return new Response(null,{status:307,headers:{Location:signed.data.signedUrl,'Cache-Control':'no-store'}});
}
