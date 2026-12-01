"use client";
import {useEffect,useRef,useState,type ChangeEvent} from 'react';
import {resourceAccept,resourceExtension,resourceFormat} from '@/lib/cms/resource-file';
import {onStudioFiles,uploadStudioFile,type UploadedFile} from './studio-files';

/** Attach one file to a Board piece: by button or by dropping it on the studio. */
export function BoardFileField({value,onUpload,onRemove}:{value:string;onUpload:(file:UploadedFile)=>void;onRemove:()=>void}){
 const input=useRef<HTMLInputElement>(null);
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function attach(file:File){
  setBusy(true);setError('');
  try{onUpload(await uploadStudioFile(file,'attach'));}
  catch(failure){setError(failure instanceof Error?failure.message:'上传失败。');}
  finally{setBusy(false);}
 }
 const latest=useRef(attach);
 useEffect(()=>{latest.current=attach;});
 useEffect(()=>onStudioFiles(files=>{const file=files.find(item=>resourceExtension(item.name));if(!file)return false;void latest.current(file);return true;}),[]);
 function choose(event:ChangeEvent<HTMLInputElement>){const file=event.target.files?.[0];event.target.value='';if(file)void attach(file);}
 const format=value?resourceFormat(value):null;
 return <div className="studio-file-field"><span>附件（可选）</span>
  {value?<p>已附上 {format?.label??'文件'} · <button type="button" className="text-link" onClick={onRemove} disabled={busy}>移除</button> · <button type="button" className="text-link" onClick={()=>input.current?.click()} disabled={busy}>更换</button></p>
   :<button type="button" className="outline-button" disabled={busy} onClick={()=>input.current?.click()}>{busy?'正在上传…':'＋ 上传文件，或直接拖进来'}</button>}
  <input ref={input} type="file" accept={resourceAccept} className="sr-only" aria-label="上传展板附件" disabled={busy} onChange={choose}/>
  <small>PDF 会直接嵌在展板上；HTML 显示成完整网页；Markdown / TXT 会填进正文（正文为空时）；其他格式显示下载按钮。</small>
  {error&&<p className="auth-error" role="alert">{error}</p>}
 </div>;
}
