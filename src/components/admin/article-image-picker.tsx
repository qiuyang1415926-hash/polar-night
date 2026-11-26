"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { PictureWithPreview } from "@/lib/cms/types";
import { studioFetch } from "./api";
export function ArticleImagePicker({onInsert,purpose="article"}:{onInsert:(markdown:string)=>void;purpose?:"article"|"cover"|"avatar"}) {
  const [photos,setPhotos]=useState<PictureWithPreview[]|null>(null);
  const [limit,setLimit]=useState(40),[query,setQuery]=useState("");
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  async function open(){setLoading(true);setError("");try{const result=await studioFetch<{photos:PictureWithPreview[]}>("/api/admin/photos");setLimit(40);setQuery("");setPhotos(result.photos.filter(photo=>photo.status==="published"));}catch(error){setError(error instanceof Error?error.message:"照片暂时无法加载。");}finally{setLoading(false);}}
  const filtered=photos?.filter(photo=>`${photo.title} ${photo.alt}`.toLowerCase().includes(query.toLowerCase()))??[];
  return <div className="article-image-picker"><button type="button" className="outline-button" disabled={loading} onClick={open}>{loading?"正在读取照片…":"从照片库插入图片"}</button><p className="quiet-note">先在后台“照片”中上传并发布，再来选择。这里只使用已公开的照片；它们也会出现在摄影画廊。{purpose==="article"?"图片会添加到正文末尾，可剪切移动到段落之间。":purpose==="avatar"?"选择后会加入关于页面照片，保存或发布介绍后生效。":"选择后会填入封面图片地址，保存或发布后生效。"}</p>{error&&<p role="alert" className="auth-error">{error}</p>}{photos!==null&&<div><div className="studio-editor-heading"><span className="eyebrow">已发布照片 / {photos.length}</span><button type="button" className="text-link" onClick={()=>setPhotos(null)}>收起 ×</button></div>{photos.length?<><label className="search-field"><span className="sr-only">搜索照片库</span><input type="search" placeholder="搜索照片…" value={query} onChange={event=>{setQuery(event.target.value);setLimit(40);}}/></label><div className="article-image-options">{filtered.slice(0,limit).map(photo=><button type="button" key={photo.id} onClick={()=>{onInsert(`![${photo.alt.replace(/[\[\]\r\n]/g," ")}](/api/media/${photo.id})`);setPhotos(null);}}><Image src={photo.thumb_url||photo.preview_url} alt={photo.alt} width={240} height={160} unoptimized/><span>{photo.title} ＋</span></button>)}</div>{filtered.length>limit&&<button type="button" className="outline-button" onClick={()=>setLimit(value=>value+40)}>加载更多照片</button>}</>:<p className="quiet-note">还没有已发布照片。保存文章草稿后，<Link href="/admin" target="_blank" className="text-link">在新窗口打开照片管理 ↗</Link>。发布照片后点击上方按钮刷新。</p>}</div>}</div>;
}
