"use client";
import {compressPhoto} from "@/lib/client-image";
import {StorageMeter} from "./storage-meter";
import {ExampleMediaManager} from "./example-media-manager";
import {ExampleArticleManager} from "./example-article-manager";
import {MailboxManager} from "./mailbox-manager";
import { AlbumManager } from "./album-manager";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import type { Post, Picture, PictureWithPreview } from "@/lib/cms/types";
import { studioFetch } from "./api";
import { PostEditor } from "./post-editor";
import { ManagedContent } from "./managed-content";
import { PhotoEditor } from "./photo-editor";
const statusName={draft:"草稿",published:"已发布",archived:"回收站"};
export function AdminStudio(){
  const [posts,setPosts]=useState<Post[]>([]);const [photos,setPhotos]=useState<PictureWithPreview[]>([]);
  const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [notice,setNotice]=useState("");
  const [tab,setTab]=useState<"posts"|"photos"|"video"|"resource"|"profile"|"album"|"music"|"journal"|"topic"|"research"|"home"|"mailbox">("posts");const [filter,setFilter]=useState("all");
  const [editor,setEditor]=useState<{type:"post";post:Post|null}|{type:"photo";photo:PictureWithPreview}|null>(null);
  const [photoLimit,setPhotoLimit]=useState(60);const [progress,setProgress]=useState({done:0,total:0});
  const [sectionDirty,setSectionDirty]=useState(false);
  function switchTab(next:typeof tab){if(sectionDirty&&!window.confirm("还有未保存的修改，确定切换栏目吗？"))return;setSectionDirty(false);setTab(next);setFilter("all");setPhotoLimit(60);}
  const [uploading,setUploading]=useState(false);const fileInput=useRef<HTMLInputElement>(null);
  useEffect(()=>{
    let active=true;
    Promise.all([studioFetch<{posts:Post[]}>("/api/admin/posts"),studioFetch<{photos:PictureWithPreview[]}>("/api/admin/photos")]).then(([a,b])=>{if(active){setPosts(a.posts);setPhotos(b.photos);}}).catch(error=>{if(active)setError(error.message);}).finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[]);
  async function reload(clearError=true){setLoading(true);if(clearError)setError("");try{const [a,b]=await Promise.all([studioFetch<{posts:Post[]}>("/api/admin/posts"),studioFetch<{photos:PictureWithPreview[]}>("/api/admin/photos")]);setPosts(a.posts);setPhotos(b.photos);}catch(error){setError(error instanceof Error?error.message:"加载失败。");}finally{setLoading(false);}}
  async function upload(event:ChangeEvent<HTMLInputElement>){
    const files=Array.from(event.target.files??[]);event.target.value="";if(!files.length)return;setUploading(true);setProgress({done:0,total:files.length});setError("");setNotice("");let completed=0;
    try{for(const original of files){let file:File;try{file=await compressPhoto(original);}catch(error){throw new Error(`“${original.name}”：${error instanceof Error?error.message:"压缩失败，请重试。"}`);}const data=new FormData();data.set("file",file);await studioFetch<{photo:Picture}>("/api/admin/photos",{method:"POST",body:data});completed++;setProgress({done:completed,total:files.length});}setNotice(`${completed} 张照片已上传为私有草稿。点击照片补充说明，再决定是否发布。`);}
    catch(error){setError(`${completed?`已有 ${completed} 张上传成功。`:""}${error instanceof Error?error.message:"上传失败。"}`);}finally{setUploading(false);await reload(false);}
  }
  function savePost(post:Post){setPosts(current=>[post,...current.filter(item=>item.id!==post.id)]);setEditor({type:"post",post});}
  function savePhoto(photo:Picture){setPhotos(current=>current.map(item=>item.id===photo.id?{...item,...photo}:item));}
  if(editor?.type==="post")return <PostEditor key={editor.post?.id??"new"} post={editor.post} onSave={savePost} onClose={()=>setEditor(null)}/>;
  if(editor?.type==="photo")return <PhotoEditor key={editor.photo.id} photo={editor.photo} onSave={savePhoto} onClose={()=>setEditor(null)}/>;
  return <section className="studio"><header className="studio-heading"><div><p className="eyebrow">仅本人可编辑</p><h1>把新的片刻，留在这里。</h1><p>文章、影像、资源与自我介绍，都在这张书桌上慢慢整理。</p></div><Link href="/account" className="text-link">我的空间</Link></header><div className="studio-navigation"><div className="journey-nav"><button aria-pressed={tab==="posts"} onClick={()=>switchTab("posts")}>文章 · {posts.length}</button><button aria-pressed={tab==="photos"} onClick={()=>switchTab("photos")}>照片 · {photos.length}</button><button aria-pressed={tab==="album"} onClick={()=>switchTab("album")}>相册集</button><button aria-pressed={tab==="video"} onClick={()=>switchTab("video")}>视频</button><button aria-pressed={tab==="resource"} onClick={()=>switchTab("resource")}>资料</button><button aria-pressed={tab==="music"} onClick={()=>switchTab("music")}>音乐</button><button aria-pressed={tab==="journal"} onClick={()=>switchTab("journal")}>每日随记</button><button aria-pressed={tab==="topic"} onClick={()=>switchTab("topic")}>分类与模块</button><button aria-pressed={tab==="research"} onClick={()=>switchTab("research")}>趣味</button><button aria-pressed={tab==="home"} onClick={()=>switchTab("home")}>首页设置</button><button aria-pressed={tab==="mailbox"} onClick={()=>switchTab("mailbox")}>信箱</button><button aria-pressed={tab==="profile"} onClick={()=>switchTab("profile")}>了解 · 个人介绍</button></div><div>{tab==="posts"?<button className="solid-button" onClick={()=>setEditor({type:"post",post:null})}>＋ 写一篇文章</button>:tab==="photos"?<><button className="solid-button" disabled={uploading} onClick={()=>fileInput.current?.click()}>{uploading?`上传中 ${progress.done} / ${progress.total}`:"＋ 上传照片"}</button><input ref={fileInput} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={upload} aria-label="选择上传照片"/></>:null}</div></div>{error&&<p className="auth-error" role="alert">{error}</p>}{notice&&<p className="journey-notice" role="status">{notice}</p>}{tab==="mailbox"?<MailboxManager/>:tab==="album"?<AlbumManager onDirty={setSectionDirty}/>:tab!=="posts"&&tab!=="photos"?<ManagedContent key={tab} kind={tab} onDirty={setSectionDirty}/>:<><div className="studio-filters"><div className="filter-tabs" role="group" aria-label="按发布状态筛选">{[{id:"all",name:"全部"},{id:"draft",name:"草稿"},{id:"published",name:"已发布"},{id:"archived",name:"回收站"}].map(item=><button aria-pressed={filter===item.id} key={item.id} onClick={()=>{setFilter(item.id);setPhotoLimit(60);}}>{item.name}</button>)}</div><button className="text-link" disabled={loading} onClick={()=>reload()}>刷新 ↻</button></div>{loading?<p className="studio-empty" role="status">正在打开你的书桌…</p>:tab==="posts"?<div className="studio-posts">{posts.filter(post=>filter==="all"||post.status===filter).map(post=><button className="studio-post-row" key={post.id} onClick={()=>setEditor({type:"post",post})}><span className={`studio-status ${post.status}`}>{statusName[post.status]}</span><span><strong>{post.title}</strong><small>{post.category} / {post.published_on}</small></span><span aria-hidden="true">↗</span></button>)}{!posts.some(post=>filter==="all"||post.status===filter)&&<div className="studio-empty"><h2>留一页空白，给下一篇文字。</h2><p>点击“写一篇文章”开始。下方可单独管理网站自带的示例文章。</p></div>}<ExampleArticleManager/></div>:<><p className="quiet-note">可一次选择多张 JPEG、PNG、WebP（原图不超过 40 MB）。自动生成最长边不超过 1920px、350 KB 以内的展示副本，电脑原图保持不变。上传后为草稿，发布才会公开；视频填写网址。</p><StorageMeter version={photos.length}/><div className="studio-photo-grid">{photos.filter(photo=>filter==="all"||photo.status===filter).slice(0,photoLimit).map(photo=><button className="studio-photo-item" key={photo.id} onClick={()=>setEditor({type:"photo",photo})}><span className="studio-thumb">{photo.preview_url&&<Image unoptimized src={photo.preview_url} alt={photo.alt} fill sizes="(max-width:700px) 100vw, 400px"/>}</span><span className="studio-photo-title">{photo.title}<small>{statusName[photo.status]} · 排序 {photo.sort_order}</small></span></button>)}</div>{photos.filter(photo=>filter==="all"||photo.status===filter).length>photoLimit&&<button className="outline-button" onClick={()=>setPhotoLimit(value=>value+60)}>加载更多照片</button>}{!photos.some(photo=>filter==="all"||photo.status===filter)&&<div className="studio-empty"><h2>把一束光，带到这里。</h2><p>选择照片上传后，写下标题与画面描述，再发布到画廊。</p></div>}<ExampleMediaManager kind="photo"/></>}</>}<p className="studio-footnote">只有管理员可以管理内容。回收站中的内容不会公开，文件会保留；可重新打开并保存为草稿恢复。</p></section>;
}
