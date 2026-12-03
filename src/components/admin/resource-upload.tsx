"use client";
import {useEffect,useRef,useState,type ChangeEvent} from 'react';
import {resourceAccept,resourceExtension} from '@/lib/cms/resource-file';
import type {ContentEntry} from '@/lib/cms/documents';
import {onStudioFiles,uploadStudioFile} from './studio-files';
export function ResourceUpload({onUpload}:{onUpload:(entries:ContentEntry[],openEditor:boolean)=>void}){
 const input=useRef<HTMLInputElement>(null);
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState(''),[progress,setProgress]=useState({current:0,total:0});
 const busyRef=useRef(false);
 async function uploadFiles(files:File[]){
  if(!files.length||busyRef.current)return;
  busyRef.current=true;setBusy(true);setError('');setNotice('');setProgress({current:0,total:files.length});const entries:ContentEntry[]=[],errors:string[]=[];
  for(const [index,file] of files.entries()){setProgress({current:index+1,total:files.length});try{
   const {entry}=await uploadStudioFile(file,'resource');if(entry)entries.push(entry);
  }catch(error){errors.push(`${file.name}：${error instanceof Error?error.message:'上传失败。'}`);}}
  if(entries.length){onUpload(entries,files.length===1&&!errors.length);setNotice(`${entries.length} 个文件已上传为草稿，补充信息后发布。`);}
  if(errors.length)setError(errors.join('\n'));
  busyRef.current=false;setBusy(false);
 }
 const latest=useRef(uploadFiles);
 useEffect(()=>{latest.current=uploadFiles;});
 // Files dropped anywhere on the studio land here while the library list is open.
 useEffect(()=>onStudioFiles(files=>{const usable=files.filter(file=>resourceExtension(file.name));if(!usable.length)return false;void latest.current(usable);return true;}),[]);
 function choose(event:ChangeEvent<HTMLInputElement>){const files=Array.from(event.target.files??[]);event.target.value='';void uploadFiles(files);}
 return <div className="music-upload"><button className="solid-button" disabled={busy} onClick={()=>input.current?.click()}>{busy?`正在上传 ${progress.current} / ${progress.total}…`:'＋ 上传文件'}</button><input ref={input} type="file" multiple accept={resourceAccept} aria-label="上传资料文件，可多选" className="sr-only" disabled={busy} onChange={choose}/>{error&&<p className="auth-error" style={{whiteSpace:'pre-line'}} role="alert">{error}</p>}{notice&&<p className="journey-notice" role="status">{notice}</p>}<p className="quiet-note">可直接把文件拖进来。PDF · Word · PPT · Excel · LaTeX · Markdown · TXT · CSV · HTML · RTF · EPUB · ZIP，每个不超过 50 MB。Markdown 和 TXT 会直接显示成正文，HTML 会显示成完整网页（单个文件，图片请用网址或内嵌）。</p></div>;
}
