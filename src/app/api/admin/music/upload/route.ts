import {revalidating} from "@/lib/cms/public-cache";
import {randomUUID} from 'node:crypto';
import type {NextRequest} from 'next/server';
import {requireAdmin,AccessError} from '@/lib/cms/admin';
import {checkOrigin,json,fail,databaseError} from '@/lib/cms/http';
import {AUDIO_LIMIT,audioExtension} from '@/lib/cms/audio';
import {initializeContent,documentRow,toContentEntry} from '@/lib/cms/document-store';
import {validateDocument} from '@/lib/cms/document-validation';
async function handlePOST(request:NextRequest){try{
 checkOrigin(request);const {client,user}=await requireAdmin();const raw=await request.json();
 if(raw.action==='prepare'){
  if(typeof raw.name!=='string'||raw.name.length>300||!Number.isInteger(raw.size)||raw.size<=0||raw.size>AUDIO_LIMIT)throw new AccessError(400,'请选择 20 MB 以内的音乐文件。');
  const extension=raw.name.split('.').at(-1)?.toLowerCase();if(!['mp3','wav','ogg','m4a'].includes(extension))throw new AccessError(400,'支持 MP3、WAV、OGG 和 M4A。');
  const path=`${user.id}/${randomUUID()}.${extension}`;const signed=await client.storage.from('site-audio').createSignedUploadUrl(path);
  if(signed.error)throw new AccessError(503,'音频存储尚未就绪。请在 Supabase 执行 docs 中的音乐存储初始化说明。');
  return json({path,token:signed.data.token});
 }
 if(raw.action!=='complete'||typeof raw.path!=='string'||!new RegExp(`^${user.id}/[0-9a-f-]{36}\\.(mp3|wav|ogg|m4a)$`).test(raw.path))throw new AccessError(400,'上传记录不正确。');
 const slug=`cms-music-${raw.path.split('/')[1].split('.')[0]}`;
 const existing=await client.from('site_posts').select('*').eq('slug',slug).eq('category','cms:music').maybeSingle();if(existing.error)databaseError(existing.error.code);if(existing.data)return json({entry:toContentEntry('music',existing.data)});
 const file=await client.storage.from('site-audio').download(raw.path);if(file.error||!file.data||file.data.size>AUDIO_LIMIT)throw new AccessError(400,'无法确认音乐文件，请重新上传。');
 const ext=audioExtension(new Uint8Array(await file.data.arrayBuffer()));if(!ext||!raw.path.endsWith(`.${ext}`))throw new AccessError(400,'文件内容与音频格式不匹配，请重新导出音乐文件。');
 await initializeContent(client,'music');
 const document=validateDocument('music',{order:0,data:{title:typeof raw.title==='string'?raw.title.slice(0,180):'未命名音乐',artist:'',description:'',src:'',objectPath:raw.path,cover:''}});
 const inserted=await client.from('site_posts').upsert({...documentRow(document),slug,status:'draft'},{onConflict:'slug',ignoreDuplicates:true}).select().maybeSingle();if(inserted.error)databaseError(inserted.error.code);
 const row=inserted.data??(await client.from('site_posts').select('*').eq('slug',slug).single()).data;
 return json({entry:toContentEntry('music',row)},201);
}catch(error){return fail(error);}}
export const POST=revalidating(handlePOST);
