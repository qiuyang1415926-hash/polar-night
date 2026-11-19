import {revalidating} from "@/lib/cms/public-cache";
import {randomUUID} from 'node:crypto';
import type {NextRequest} from 'next/server';
import {requireAdmin,AccessError} from '@/lib/cms/admin';
import {checkOrigin,json,fail,databaseError} from '@/lib/cms/http';
import {PDF_LIMIT,isPdf,resourceFilePath} from '@/lib/cms/resource-file';
import {initializeContent,documentRow,toContentEntry} from '@/lib/cms/document-store';
import {validateDocument} from '@/lib/cms/document-validation';
async function handlePOST(request:NextRequest){try{
 checkOrigin(request);const {client,user}=await requireAdmin();if(Number(request.headers.get('content-length'))>4096)throw new AccessError(413,'请求内容过大。');const raw=await request.json();
 if(raw.action==='prepare'){
  if(typeof raw.name!=='string'||raw.name.length>300||!Number.isInteger(raw.size)||raw.size<=0||raw.size>PDF_LIMIT)throw new AccessError(400,'请选择 20 MB 以内的 PDF 文件。');
  if(!/\.pdf$/i.test(raw.name))throw new AccessError(400,'仅支持 PDF 文件。');
  const path=`${user.id}/${randomUUID()}.pdf`;const signed=await client.storage.from('site-resources').createSignedUploadUrl(path);
  if(signed.error)throw new AccessError(503,'PDF 存储尚未就绪。请先执行 supabase/migrations/20261026_resource_pdf_storage.sql。');
  return json({path,token:signed.data.token});
 }
 if(raw.action!=='complete'||typeof raw.path!=='string'||(!resourceFilePath.test(raw.path)||!raw.path.startsWith(`${user.id}/`)))throw new AccessError(400,'上传记录不正确。');
 const slug=`cms-resource-${raw.path.split('/')[1].split('.')[0]}`;
 const existing=await client.from('site_posts').select('*').eq('slug',slug).eq('category','cms:resource').maybeSingle();if(existing.error)databaseError(existing.error.code);if(existing.data)return json({entry:toContentEntry('resource',existing.data)});
 const file=await client.storage.from('site-resources').download(raw.path);if(file.error||!file.data||!file.data.size||file.data.size>PDF_LIMIT)throw new AccessError(400,'无法确认 PDF 文件，请重新上传。');
 if(!isPdf(new Uint8Array(await file.data.slice(0,32).arrayBuffer())))throw new AccessError(400,'文件内容不是支持的 PDF，请重新选择。');
 await initializeContent(client,'resource');
 const document=validateDocument('resource',{order:0,data:{title:typeof raw.title==='string'&&raw.title.trim()?raw.title.trim().slice(0,180):'未命名 PDF 资料',description:'',url:'',objectPath:raw.path,category:'收藏',label:'PDF'}});
 const inserted=await client.from('site_posts').upsert({...documentRow(document),slug,status:'draft'},{onConflict:'slug',ignoreDuplicates:true}).select().maybeSingle();if(inserted.error)databaseError(inserted.error.code);
 const row=inserted.data??(await client.from('site_posts').select('*').eq('slug',slug).single()).data;
 return json({entry:toContentEntry('resource',row)},201);
}catch(error){return fail(error);}}
export const POST=revalidating(handlePOST);
