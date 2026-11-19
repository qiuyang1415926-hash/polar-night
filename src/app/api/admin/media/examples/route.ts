import {revalidating} from "@/lib/cms/public-cache";
import type {NextRequest} from 'next/server';
import {requireAdmin,AccessError} from '@/lib/cms/admin';
import {checkOrigin,json,fail,databaseError} from '@/lib/cms/http';
import {readExamplePhotos} from '@/lib/cms/example-photo-store';
import {examplePhotoCategory,examplePhotoSlug} from '@/lib/cms/example-photos';
import {localPhotoItems} from '@/lib/cms/media-catalog';
import {adminVideoItems} from '@/lib/cms/media-catalog';
import {readContent,initializeContent} from '@/lib/cms/document-store';
import type {SupabaseClient} from '@supabase/supabase-js';

async function readExamples(client:SupabaseClient){
 const [photos,videos]=await Promise.all([readExamplePhotos(client),readContent(client,'video')]);
 return [...photos,...adminVideoItems(videos.entries,videos.initialized).filter(item=>item.id.startsWith('video:cms-video-default-'))];
}

export async function GET(){try{
 const {client}=await requireAdmin();
 return json({items:await readExamples(client)});
}catch(error){return fail(error);}}

async function handlePATCH(request:NextRequest){try{
 checkOrigin(request);const {client}=await requireAdmin();
 if(Number(request.headers.get('content-length'))>2000)throw new AccessError(413,'提交内容过大。');
 const input=await request.json();
 if(!['published','archived'].includes(input?.status))throw new AccessError(400,'请选择有效的影像状态。');
 if(typeof input?.id==='string'&&input.id.startsWith('video:cms-video-default-')){
  // Seed the existing video collection only when the owner makes a change.
  const current=await readExamples(client);
  if(!current.some(item=>item.id===input.id))throw new AccessError(404,'示例视频不存在。');
  const collection=await initializeContent(client,'video');
  const entry=collection.entries.find(entry=>`video:${entry.slug}`===input.id);
  if(!entry)throw new AccessError(404,'示例视频不存在。');
  const {data,error}=await client.from('site_posts').update({status:input.status}).eq('id',entry.id).eq('updated_at',entry.updated_at).select('id').maybeSingle();
  if(error)databaseError(error.code);
  if(!data)throw new AccessError(409,'内容刚刚被更新，请刷新后重试。');
  return json({items:await readExamples(client)});
 }
 const item=localPhotoItems().find(item=>item.id===input?.id);
 if(!item||!['published','archived'].includes(input?.status))throw new AccessError(400,'请选择有效的示例照片和状态。');
 const {error}=await client.from('site_posts').upsert({slug:examplePhotoSlug(item.id),title:item.title,excerpt:'示例照片显示设置',category:examplePhotoCategory,status:'published',body:JSON.stringify({version:1,mediaId:item.id,hidden:input.status==='archived'})},{onConflict:'slug'});
 if(error)databaseError(error.code);
 return json({items:await readExamples(client)});
}catch(error){return fail(error);}}
export const PATCH=revalidating(handlePATCH);
