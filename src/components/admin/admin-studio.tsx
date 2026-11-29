"use client";
import {dropStudioFiles,keepStudioFiles} from "./studio-files";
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
import { PersonalNotes } from "./personal-notes";
import { FitnessLog, loadFitness, type FitnessData } from "./fitness-log";
import { StudioShortcuts, ShortcutHint, type StudioCommand } from "./studio-shortcuts";
const tabNames={posts:"文章",photos:"照片",album:"相册集",video:"视频",resource:"资料",link:"链接",music:"音乐",journal:"每日随记",reading:"书单 · 推荐",topic:"分类与模块",research:"趣味",home:"首页设置",mailbox:"信箱",profile:"了解 · 个人介绍",personal:"Personal · 私人随记",fitness:"运动 · 私人记录",board:"展板"} as const;
const statusName={draft:"草稿",published:"已发布",archived:"回收站"};
/** initialTab: /admin?tab=personal (from the account page) opens that module directly. */
export function AdminStudio({initialTab,initial,fitness}:{initialTab?:string;initial?:{posts:Post[];photos:PictureWithPreview[]};fitness?:FitnessData}={}){
  const [posts,setPosts]=useState<Post[]>(initial?.posts??[]);const [photos,setPhotos]=useState<PictureWithPreview[]>(initial?.photos??[]);
  const [loading,setLoading]=useState(!initial);const [error,setError]=useState("");const [notice,setNotice]=useState("");
  const [tab,setTab]=useState<keyof typeof tabNames>(initialTab&&initialTab in tabNames?initialTab as keyof typeof tabNames:"posts");const [filter,setFilter]=useState("all");
  const [editor,setEditor]=useState<{type:"post";post:Post|null}|{type:"photo";photo:PictureWithPreview}|null>(null);
  const [photoLimit,setPhotoLimit]=useState(60);const [progress,setProgress]=useState({done:0,total:0});
  const [sectionDirty,setSectionDirty]=useState(false);
  function switchTab(next:typeof tab){if(sectionDirty&&!window.confirm("还有未保存的修改，确定切换栏目吗？"))return;setSectionDirty(false);setTab(next);setFilter("all");setPhotoLimit(60);}
  const [uploading,setUploading]=useState(false);const fileInput=useRef<HTMLInputElement>(null);
  const [query,setQuery]=useState("");const [dropping,setDropping]=useState(false);
  // Read the fitness log quietly once the studio is up, so its tab opens already filled.
  useEffect(()=>{if(fitness)return;const id=setTimeout(()=>{loadFitness().catch(()=>{});},1200);return()=>clearTimeout(id);},[fitness]);
  useEffect(()=>{
    let active=true;
    const first=initial?Promise.resolve([{posts:initial.posts},{photos:initial.photos}] as const):Promise.all([studioFetch<{posts:Post[]}>("/api/admin/posts"),studioFetch<{photos:PictureWithPreview[]}>("/api/admin/photos")]);
    first.then(([a,b])=>{if(active){setPosts(a.posts);setPhotos(b.photos);
      // Arriving from a public page's “编辑这篇” opens that post directly.
      const wanted=new URLSearchParams(location.search).get("edit");const post=wanted?a.posts.find(item=>item.slug===wanted):undefined;if(post)setEditor({type:"post",post});if(wanted)history.replaceState(null,"","/admin");}}).catch(error=>{if(active)setError(error.message);}).finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  // Only the first render: the lists the page arrived with, or a fetch when it came without them.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  async function reload(clearError=true){setLoading(true);if(clearError)setError("");try{const [a,b]=await Promise.all([studioFetch<{posts:Post[]}>("/api/admin/posts"),studioFetch<{photos:PictureWithPreview[]}>("/api/admin/photos")]);setPosts(a.posts);setPhotos(b.photos);}catch(error){setError(error instanceof Error?error.message:"加载失败。");}finally{setLoading(false);}}
  /** Up to three photos compress and upload at once; one failure doesn't stop the rest. */
  async function uploadFiles(files:File[]){
    files=files.filter(file=>/^image\/(jpeg|png|webp)$/.test(file.type));if(!files.length||uploading)return;
    setUploading(true);setProgress({done:0,total:files.length});setError("");setNotice("");let completed=0;const failures:string[]=[];const queue=[...files];
    const worker=async()=>{for(let original=queue.shift();original;original=queue.shift()){try{const file=await compressPhoto(original);const data=new FormData();data.set("file",file);await studioFetch<{photo:Picture}>("/api/admin/photos",{method:"POST",body:data});completed++;setProgress({done:completed,total:files.length});}catch(error){failures.push(`“${original.name}”：${error instanceof Error?error.message:"上传失败，请重试。"}`);}}};
    try{await Promise.all(Array.from({length:Math.min(3,files.length)},worker));
      if(completed)setNotice(`${completed} 张照片已上传为私有草稿。点击照片补充说明，再决定是否发布。`);
      if(failures.length)setError(`${completed?`已有 ${completed} 张上传成功。`:""}${failures.join(" ")}`);}
    finally{setUploading(false);await reload(false);}
  }
  async function upload(event:ChangeEvent<HTMLInputElement>){const files=Array.from(event.target.files??[]);event.target.value="";await uploadFiles(files);}
  function dropFiles(event:React.DragEvent){event.preventDefault();setDropping(false);const files=Array.from(event.dataTransfer.files);if(!files.length)return;
    // An open editor or the library list takes documents; pictures go to photos; other files open the library.
    if(dropStudioFiles(files))return;
    if(files.every(file=>file.type.startsWith("image/"))){if(tab!=="photos")switchTab("photos");void uploadFiles(files);return;}
    keepStudioFiles(files);switchTab("resource");}
  function savePost(post:Post){setPosts(current=>[post,...current.filter(item=>item.id!==post.id)]);setEditor({type:"post",post});}
  function savePhoto(photo:Picture){setPhotos(current=>current.map(item=>item.id===photo.id?{...item,...photo}:item));}
  const commands:StudioCommand[]=[
    {id:"new-post",label:"写一篇新文章",hint:"文章",run:()=>setEditor({type:"post",post:null})},
    {id:"upload",label:"上传照片",hint:"照片",run:()=>{switchTab("photos");requestAnimationFrame(()=>fileInput.current?.click());}},
    ...(Object.keys(tabNames) as (keyof typeof tabNames)[]).map(id=>({id:`tab-${id}`,label:`前往 · ${tabNames[id]}`,hint:"栏目",run:()=>switchTab(id)})),
    ...posts.map(post=>({id:`post-${post.id}`,label:post.title,hint:`${statusName[post.status]} · ${post.category}`,run:()=>setEditor({type:"post",post})})),
    {id:"site",label:"打开网站首页",hint:"新窗口",run:()=>window.open("/","_blank")},
  ];
  const shortcuts=<StudioShortcuts commands={commands}/>;
  if(editor?.type==="post")return <>{shortcuts}<PostEditor key={editor.post?.id??"new"} post={editor.post} onSave={savePost} onClose={()=>setEditor(null)}/></>;
  if(editor?.type==="photo")return <>{shortcuts}<PhotoEditor key={editor.photo.id} photo={editor.photo} onSave={savePhoto} onClose={()=>setEditor(null)}/></>;
  return <section className={`studio${dropping?" is-dropping":""}`} onDragOver={event=>{if(event.dataTransfer.types.includes("Files")){event.preventDefault();setDropping(true);}}} onDragLeave={event=>{if(!event.currentTarget.contains(event.relatedTarget as Node))setDropping(false);}} onDrop={dropFiles}>{shortcuts}<div className="studio-drop-hint" aria-hidden="true">松开即可上传</div><header className="studio-heading"><div><h1>管理内容</h1></div><Link href="/account" className="text-link">我的空间</Link></header><ShortcutHint/><div className="studio-navigation"><div className="journey-nav"><button aria-pressed={tab==="posts"} onClick={()=>switchTab("posts")}>文章 · {posts.length}</button><button aria-pressed={tab==="photos"} onClick={()=>switchTab("photos")}>照片 · {photos.length}</button><button aria-pressed={tab==="album"} onClick={()=>switchTab("album")}>相册集</button><button aria-pressed={tab==="video"} onClick={()=>switchTab("video")}>视频</button><button aria-pressed={tab==="resource"} onClick={()=>switchTab("resource")}>资料</button><button aria-pressed={tab==="link"} onClick={()=>switchTab("link")}>链接</button><button aria-pressed={tab==="music"} onClick={()=>switchTab("music")}>音乐</button><button aria-pressed={tab==="journal"} onClick={()=>switchTab("journal")}>每日随记</button><button aria-pressed={tab==="board"} onClick={()=>switchTab("board")}>展板</button><button aria-pressed={tab==="reading"} onClick={()=>switchTab("reading")}>书单 · 推荐</button><button aria-pressed={tab==="topic"} onClick={()=>switchTab("topic")}>分类与模块</button><button aria-pressed={tab==="research"} onClick={()=>switchTab("research")}>趣味</button><button aria-pressed={tab==="home"} onClick={()=>switchTab("home")}>首页设置</button><button aria-pressed={tab==="mailbox"} onClick={()=>switchTab("mailbox")}>信箱</button><button aria-pressed={tab==="profile"} onClick={()=>switchTab("profile")}>了解 · 个人介绍</button><button className="studio-tab-personal" aria-pressed={tab==="personal"} onClick={()=>switchTab("personal")}>🔒 Personal</button><button className="studio-tab-personal" aria-pressed={tab==="fitness"} onClick={()=>switchTab("fitness")}>🔒 运动</button></div><div>{tab==="posts"?<button className="solid-button" onClick={()=>setEditor({type:"post",post:null})}>＋ 写一篇文章</button>:tab==="photos"?<><button className="solid-button" disabled={uploading} onClick={()=>fileInput.current?.click()}>{uploading?`上传中 ${progress.done} / ${progress.total}`:"＋ 上传照片"}</button><input ref={fileInput} className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={upload} aria-label="选择上传照片"/></>:null}</div></div>{error&&<p className="auth-error" role="alert">{error}</p>}{notice&&<p className="journey-notice" role="status">{notice}</p>}{tab==="mailbox"?<MailboxManager/>:tab==="personal"?<PersonalNotes onDirty={setSectionDirty}/>:tab==="fitness"?<FitnessLog initial={fitness} onDirty={setSectionDirty}/>:tab==="album"?<AlbumManager onDirty={setSectionDirty}/>:tab!=="posts"&&tab!=="photos"?<ManagedContent key={tab} kind={tab} onDirty={setSectionDirty}/>:<><div className="studio-filters"><div className="filter-tabs" role="group" aria-label="按发布状态筛选">{[{id:"all",name:"全部"},{id:"draft",name:"草稿"},{id:"published",name:"已发布"},{id:"archived",name:"回收站"}].map(item=>{const list:{status:string}[]=tab==="posts"?posts:photos;const count=list.filter(entry=>item.id==="all"||entry.status===item.id).length;return <button aria-pressed={filter===item.id} key={item.id} onClick={()=>{setFilter(item.id);setPhotoLimit(60);}}>{item.name}<span className="filter-count">{count}</span></button>;})}</div>{tab==="posts"&&<label className="search-field studio-search"><span className="sr-only">搜索文章</span><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="搜索标题或分类…"/></label>}<button className="text-link" disabled={loading} onClick={()=>reload()}>刷新 ↻</button></div>{loading?<p className="studio-empty" role="status">正在打开你的书桌…</p>:tab==="posts"?<div className="studio-posts">{posts.filter(post=>(filter==="all"||post.status===filter)&&`${post.title} ${post.category} ${post.slug}`.toLowerCase().includes(query.trim().toLowerCase())).map(post=><button className="studio-post-row" key={post.id} onClick={()=>setEditor({type:"post",post})}><span className={`studio-status ${post.status}`}>{statusName[post.status]}</span><span><strong>{post.title}</strong><small>{post.category} / {post.published_on}</small></span><span aria-hidden="true">↗</span></button>)}{!posts.some(post=>filter==="all"||post.status===filter)&&<div className="studio-empty"><h2>留一页空白，给下一篇文字。</h2><p>点击“写一篇文章”开始。下方可单独管理网站自带的示例文章。</p></div>}<ExampleArticleManager/></div>:<><p className="quiet-note">可一次选择多张 JPEG、PNG、WebP（原图不超过 40 MB）。自动生成最长边不超过 1920px、350 KB 以内的展示副本，电脑原图保持不变。上传后为草稿，发布才会公开；视频填写网址。</p><StorageMeter version={photos.length}/><div className="studio-photo-grid">{photos.filter(photo=>filter==="all"||photo.status===filter).slice(0,photoLimit).map(photo=><button className="studio-photo-item" key={photo.id} onClick={()=>setEditor({type:"photo",photo})}><span className="studio-thumb">{photo.preview_url&&<Image unoptimized src={photo.thumb_url||photo.preview_url} alt={photo.alt} fill sizes="(max-width:700px) 100vw, 400px"/>}</span><span className="studio-photo-title">{photo.title}<small>{statusName[photo.status]} · 排序 {photo.sort_order}</small></span></button>)}</div>{photos.filter(photo=>filter==="all"||photo.status===filter).length>photoLimit&&<button className="outline-button" onClick={()=>setPhotoLimit(value=>value+60)}>加载更多照片</button>}{!photos.some(photo=>filter==="all"||photo.status===filter)&&<div className="studio-empty"><h2>把一束光，带到这里。</h2><p>选择照片上传后，写下标题与画面描述，再发布到画廊。</p></div>}<ExampleMediaManager kind="photo"/></>}</>}<p className="studio-footnote">只有管理员可以管理内容。回收站中的内容不会公开，文件会保留；可重新打开并保存为草稿恢复。</p></section>;
}
