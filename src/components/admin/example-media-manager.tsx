"use client";
import {useEffect,useState} from 'react';
import type {LibraryItem} from '@/lib/media-library';
import {MediaThumbnail} from '@/components/media/media-thumbnail';
import {studioFetch} from './api';

export function ExampleMediaManager({kind,onChange}:{kind:'photo'|'video';onChange?:()=>Promise<void>}){
 const [items,setItems]=useState<LibraryItem[]>([]),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('');
 const [filter,setFilter]=useState<'published'|'archived'>('published');
 useEffect(()=>{let active=true;studioFetch<{items:LibraryItem[]}>('/api/admin/media/examples').then(result=>{if(active)setItems(result.items);}).catch(error=>{if(active)setError(error.message);}).finally(()=>{if(active)setLoading(false);});return()=>{active=false;};},[]);
 async function change(item:LibraryItem){
  if(busy)return;setBusy(true);setError('');setNotice('');
  const status=item.status==='archived'?'published':'archived';
  try{
   const result=await studioFetch<{items:LibraryItem[]}>('/api/admin/media/examples',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:item.id,status})});
   setItems(result.items);setNotice(status==='archived'?'已移入回收站，刷新影像页即可看到变化。':'已恢复到影像页。');await onChange?.();
  }catch(error){setError(error instanceof Error?error.message:'操作失败，请重试。');}finally{setBusy(false);}
 }
 const visible=items.filter(item=>item.kind===kind&&item.status===filter);
 return <section className="example-media-manager"><div className="section-heading"><h2>示例{kind==='photo'?'照片':'视频'}</h2><div className="filter-tabs" role="group" aria-label="示例影像状态"><button aria-pressed={filter==='published'} onClick={()=>setFilter('published')}>显示中</button><button aria-pressed={filter==='archived'} onClick={()=>setFilter('archived')}>回收站</button></div></div><p className="quiet-note">示例也可以移除。移入回收站后会从画廊和相册中隐藏，随时可以恢复。</p>{error&&<p role="alert" className="auth-error">{error}</p>}{notice&&<p role="status" className="journey-notice">{notice}</p>}{loading?<p role="status">正在读取示例…</p>:<div className="studio-photo-grid">{visible.map(item=><article className="studio-photo-item" key={item.id}><span className="studio-thumb"><MediaThumbnail item={item} admin/></span><span className="studio-photo-title">{item.title}</span><button className={filter==='archived'?'outline-button':'studio-archive'} disabled={busy} onClick={()=>change(item)} aria-label={`${filter==='archived'?'恢复':'移入回收站'}：${item.title}`}>{filter==='archived'?'恢复显示':'移入回收站'}</button></article>)}{!visible.length&&<p className="quiet-note">{filter==='archived'?'没有已移除的示例。':'所有示例均已移除，可到回收站恢复。'}</p>}</div>}</section>;
}
