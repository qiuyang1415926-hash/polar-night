import {unstable_cache} from 'next/cache';
import {publicClient} from '@/lib/cms/public';
import {parseDocument} from '@/lib/cms/document-validation';
import {SITE_CONTENT_TAG} from '@/lib/cms/public-cache';
/**
 * Pressing play used to wait on two database calls (find the track, sign a link) before the audio
 * could even start buffering. The signed link (valid 60 min) is now kept for 40 min, so every link
 * handed out still has at least 20 min left, and the browser reuses the redirect for 10 min.
 * A studio change drops the cache with the rest of the published content.
 */
const signedTrack=unstable_cache(async(slug:string):Promise<string|null>=>{
 const client=publicClient();if(!client)return null;
 const {data,error}=await client.from('site_posts').select('body').eq('slug',slug).eq('category','cms:music').eq('status','published').maybeSingle();
 if(error)throw Error(error.message);
 const document=data?parseDocument('music',data.body):null;
 if(!document||!('objectPath' in document.data)||!document.data.objectPath)return null;
 const signed=await client.storage.from('site-audio').createSignedUrl(document.data.objectPath,3600);
 if(signed.error)throw Error(signed.error.message);
 return signed.data.signedUrl;
},['music-signed-link'],{tags:[SITE_CONTENT_TAG],revalidate:2400});
export async function GET(_request:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;if(!/^cms-music-[0-9a-f-]{36}$/i.test(slug))return new Response(null,{status:404});
 let location:string|null;
 try{location=await signedTrack(slug);}catch{return new Response(null,{status:503,headers:{'Cache-Control':'no-store'}});}
 if(!location)return new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
 return new Response(null,{status:307,headers:{Location:location,'Cache-Control':'private, max-age=600'}});
}
