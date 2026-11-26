import {revalidating} from "@/lib/cms/public-cache";
import {randomUUID} from 'node:crypto';
import type {NextRequest} from 'next/server';
import {requireAdmin,AccessError} from '@/lib/cms/admin';
import {checkOrigin,json,fail,databaseError} from '@/lib/cms/http';
import {RESOURCE_LIMIT,matchesResourceFormat,readableText,resourceExtension,resourceFilePath,resourceFormat} from '@/lib/cms/resource-file';
import {initializeContent,documentRow,toContentEntry} from '@/lib/cms/document-store';
import {validateDocument} from '@/lib/cms/document-validation';
async function handlePOST(request:NextRequest){try{
 checkOrigin(request);const {client,user}=await requireAdmin();if(Number(request.headers.get('content-length'))>4096)throw new AccessError(413,'请求内容过大。');const raw=await request.json();
 if(raw.action==='prepare'){
  if(typeof raw.name!=='string'||raw.name.length>300||!Number.isInteger(raw.size)||raw.size<=0||raw.size>RESOURCE_LIMIT)throw new AccessError(400,'每个文件请控制在 50 MB 以内。');
  const extension=resourceExtension(raw.name);if(!extension)throw new AccessError(400,'暂不支持这种文件格式。');
  const path=`${user.id}/${randomUUID()}.${extension}`;const signed=await client.storage.from('site-resources').createSignedUploadUrl(path);
  if(signed.error)throw new AccessError(503,'文件存储尚未就绪。请先执行 supabase/migrations/20261126_owner_passkeys.sql。');
  return json({path,token:signed.data.token,contentType:resourceFormat(raw.name)!.mime});
 }
 if(!['complete','attach'].includes(raw.action)||typeof raw.path!=='string'||(!resourceFilePath.test(raw.path)||!raw.path.startsWith(`${user.id}/`)))throw new AccessError(400,'上传记录不正确。');
 const slug=`cms-resource-${raw.path.split('/')[1].split('.')[0]}`;
 if(raw.action==='complete'){const existing=await client.from('site_posts').select('*').eq('slug',slug).eq('category','cms:resource').maybeSingle();if(existing.error)databaseError(existing.error.code);if(existing.data)return json({entry:toContentEntry('resource',existing.data)});}
 const file=await client.storage.from('site-resources').download(raw.path);if(file.error||!file.data||!file.data.size||file.data.size>RESOURCE_LIMIT)throw new AccessError(400,'无法确认文件，请重新上传。');
 if(!matchesResourceFormat(raw.path,new Uint8Array(await file.data.slice(0,4096).arrayBuffer()))){await client.storage.from('site-resources').remove([raw.path]);throw new AccessError(400,'文件内容和扩展名不一致，请重新选择。');}
 const label=resourceFormat(raw.path)!.label;
 // Markdown, TXT, LaTeX and CSV are also read in as text, so the page can show them, not just offer a download.
 const text=resourceFormat(raw.path)!.signature==='text'?readableText(raw.path,new Uint8Array(await file.data.arrayBuffer())):'';
 if(raw.action==='attach')return json({path:raw.path,label,...(text?{text}:{})});
 await initializeContent(client,'resource');
 const document=validateDocument('resource',{order:0,data:{title:typeof raw.title==='string'&&raw.title.trim()?raw.title.trim().slice(0,180):'未命名资料',description:'',url:'',objectPath:raw.path,category:'收藏',label,...(text?{body:text.slice(0,100000)}:{})}});
 const inserted=await client.from('site_posts').upsert({...documentRow(document),slug,status:'draft'},{onConflict:'slug',ignoreDuplicates:true}).select().maybeSingle();if(inserted.error)databaseError(inserted.error.code);
 const row=inserted.data??(await client.from('site_posts').select('*').eq('slug',slug).single()).data;
 return json({entry:toContentEntry('resource',row),path:raw.path,label},201);
}catch(error){return fail(error);}}
export const POST=revalidating(handlePOST);
