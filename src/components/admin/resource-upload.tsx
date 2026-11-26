"use client";
import {useRef,useState,type ChangeEvent} from 'react';
import {createClient} from '@/lib/supabase/client';
import {RESOURCE_LIMIT,matchesResourceFormat,resourceAccept,resourceExtension} from '@/lib/cms/resource-file';
import type {ContentEntry} from '@/lib/cms/documents';
import {studioFetch} from './api';
export function ResourceUpload({onUpload}:{onUpload:(entries:ContentEntry[],openEditor:boolean)=>void}){
 const input=useRef<HTMLInputElement>(null);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[progress,setProgress]=useState({current:0,total:0});
 async function upload(event:ChangeEvent<HTMLInputElement>){
  const files=Array.from(event.target.files??[]);event.target.value='';if(!files.length||busy)return;
  setBusy(true);setError('');setNotice('');setProgress({current:0,total:files.length});const entries:ContentEntry[]=[],errors:string[]=[];
  try{const client=createClient();if(!client)throw Error('尚未连接上传服务。');
   for(const [index,file] of files.entries()){setProgress({current:index+1,total:files.length});try{
    if(!file.size||file.size>RESOURCE_LIMIT)throw Error('每个文件请控制在 50 MB 以内。');
    const extension=resourceExtension(file.name);if(!extension)throw Error('暂不支持这种格式。');
    if(!matchesResourceFormat(file.name,new Uint8Array(await file.slice(0,4096).arrayBuffer())))throw Error('文件内容和扩展名不一致。');
    const prepared=await studioFetch<{path:string;token:string;contentType:string}>('/api/admin/resources/upload',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'prepare',name:`document.${extension}`,size:file.size})});
    const result=await client.storage.from('site-resources').uploadToSignedUrl(prepared.path,prepared.token,file,{contentType:prepared.contentType});
    if(result.error)throw Error(/mime|type/i.test(result.error.message)?'存储还不接受这种格式，请先执行最新的数据库迁移。':'上传失败，请重试。');
    const completed=await studioFetch<{entry:ContentEntry}>('/api/admin/resources/upload',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'complete',path:prepared.path,title:file.name.replace(/\.[^.]+$/,'')})});entries.push(completed.entry);
   }catch(error){errors.push(`${file.name}：${error instanceof Error?error.message:'上传失败。'}`);}}
   if(entries.length){onUpload(entries,files.length===1&&!errors.length);setNotice(`${entries.length} 个文件已上传为草稿，补充信息后发布。`);}
   if(errors.length)setError(errors.join('\n'));
  }catch(error){setError(error instanceof Error?error.message:'上传失败。');}finally{setBusy(false);}
 }
 return <div className="music-upload"><button className="solid-button" disabled={busy} onClick={()=>input.current?.click()}>{busy?`正在上传 ${progress.current} / ${progress.total}…`:'＋ 上传文件'}</button><input ref={input} type="file" multiple accept={resourceAccept} aria-label="上传资料文件，可多选" className="sr-only" disabled={busy} onChange={upload}/>{error&&<p className="auth-error" style={{whiteSpace:'pre-line'}} role="alert">{error}</p>}{notice&&<p className="journey-notice" role="status">{notice}</p>}<p className="quiet-note">PDF · Word · PPT · Excel · LaTeX · Markdown · TXT · CSV · RTF · EPUB · ZIP 等，每个不超过 50 MB，可多选。</p></div>;
}
