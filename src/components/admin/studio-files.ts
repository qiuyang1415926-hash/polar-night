"use client";
import {createClient} from '@/lib/supabase/client';
import {RESOURCE_LIMIT,matchesResourceFormat,resourceExtension,resourceFormat} from '@/lib/cms/resource-file';
import type {ContentEntry} from '@/lib/cms/documents';
import {studioFetch} from './api';

export type UploadedFile={path:string;label:string;text?:string;entry?:ContentEntry};

/**
 * Upload one document to private storage and confirm it on the server.
 * "resource" also creates a draft in the library; "attach" only returns the stored file
 * (and its text for Markdown, TXT, LaTeX and CSV) for an editor to use, as on the Board.
 */
export async function uploadStudioFile(file:File,mode:'resource'|'attach'):Promise<UploadedFile>{
 const client=createClient();if(!client)throw Error('尚未连接上传服务。');
 if(!file.size||file.size>RESOURCE_LIMIT)throw Error('每个文件请控制在 50 MB 以内。');
 const extension=resourceExtension(file.name);if(!extension)throw Error('暂不支持这种格式。');
 const body=await asUtf8(file);
 if(!matchesResourceFormat(file.name,new Uint8Array(await body.slice(0,4096).arrayBuffer())))throw Error('文件内容和扩展名不一致。');
 const json={method:'POST',headers:{'Content-Type':'application/json'}};
 const prepared=await studioFetch<{path:string;token:string;contentType:string}>('/api/admin/resources/upload',{...json,body:JSON.stringify({action:'prepare',name:`document.${extension}`,size:file.size})});
 // The storage client sends a Blob as form data and labels it with the Blob's own type, not contentType:
 // relabel it, or an .html file goes up as text/html and the bucket refuses it.
 const result=await client.storage.from('site-resources').uploadToSignedUrl(prepared.path,prepared.token,new Blob([body],{type:prepared.contentType}),{contentType:prepared.contentType});
 if(result.error)throw Error(/mime|type/i.test(result.error.message)?'存储还不接受这种格式，请先执行最新的数据库迁移。':'上传失败，请重试。');
 return studioFetch<UploadedFile>('/api/admin/resources/upload',{...json,body:JSON.stringify({action:mode==='resource'?'complete':'attach',path:prepared.path,title:file.name.replace(/\.[^.]+$/,'')})});
}

/** Web pages saved in GBK/GB18030 (common for Chinese pages) are converted to UTF-8, which the site serves them as. */
async function asUtf8(file:File):Promise<Blob>{
 if(!resourceFormat(file.name)?.page)return file;
 const bytes=new Uint8Array(await file.arrayBuffer());
 try{new TextDecoder('utf-8',{fatal:true}).decode(bytes);return file;}
 catch{try{return new Blob([new TextDecoder('gb18030',{fatal:true}).decode(bytes)]);}catch{return file;}}
}

/* Files dropped anywhere on the studio. The open editor or upload area that can take them does;
   if none is open, they wait here until the resource list mounts and picks them up. */
type Handler=(files:File[])=>boolean;
const handlers:Handler[]=[];
let waiting:File[]=[];
export function onStudioFiles(handler:Handler){
 handlers.push(handler);
 if(waiting.length){const files=waiting;waiting=[];if(!handler(files))waiting=files;}
 return ()=>{const index=handlers.indexOf(handler);if(index>=0)handlers.splice(index,1);};
}
/** The most recently mounted handler wins. Returns false when nothing took the files. */
export function dropStudioFiles(files:File[]){for(const handler of [...handlers].reverse())if(handler(files))return true;return false;}
export function keepStudioFiles(files:File[]){waiting=files;}
