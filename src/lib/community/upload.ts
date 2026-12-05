import {randomUUID} from 'node:crypto';
import type {SupabaseClient} from '@supabase/supabase-js';
import {imageExtension} from '@/lib/cms/validation';
import {AccessError} from '@/lib/cms/admin';
export async function communityImage(client:SupabaseClient,userId:string,file:File,kind:'avatars'|'letters'|'comments'|'food'){
 const limit=(kind==='avatars'?2:3)*1024*1024;if(!file.size||file.size>limit)throw new AccessError(400,`图片请控制在 ${kind==='avatars'?2:3} MB 以内。`);const bytes=new Uint8Array(await file.arrayBuffer()),extension=imageExtension(bytes);if(!extension)throw new AccessError(400,'请选择 JPEG、PNG 或 WebP 图片。');const path=`${userId}/${kind}/${randomUUID()}.${extension}`;const {error}=await client.storage.from('site-community').upload(path,bytes,{contentType:{jpg:'image/jpeg',png:'image/png',webp:'image/webp'}[extension],upsert:false});if(error)throw new AccessError(503,'图片暂时无法上传，请稍后再试。');return path;
}
