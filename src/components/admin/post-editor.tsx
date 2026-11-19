"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { TopicSelect } from "./topic-select";
import { ArticleImagePicker } from "./article-image-picker";
import { ELAINA_CATEGORY } from "@/lib/elaina";
import { ArticleBody } from "@/components/article-body";
import type { Post, PostInput, Status } from "@/lib/cms/types";
import { studioFetch } from "./api";
import {normalizeArticleSlug,validatePost} from "@/lib/cms/validation";
import {ShortcutHint} from "./studio-shortcuts";

type Backup={form:PostInput;at:number};
const backupKey=(id:string|undefined)=>`polar-night.studio.post.${id??"new"}`;
function readBackup(id:string|undefined,current:PostInput):Backup|null{
 try{const backup=JSON.parse(localStorage.getItem(backupKey(id))??"null") as Backup|null;return backup&&JSON.stringify(backup.form)!==JSON.stringify(current)?backup:null;}catch{return null;}
}
/** Characters for Chinese, words for Latin text; about 300 / 200 per minute. */
function measure(body:string){const han=(body.match(/[\u3400-\u9fff]/g)??[]).length,latin=(body.match(/[A-Za-zÀ-ÿ]+/g)??[]).length;return {count:han+latin,minutes:Math.max(1,Math.ceil(han/300+latin/200))};}

export function PostEditor({post,onSave,onClose}:{post:Post|null;onSave:(post:Post)=>void;onClose:()=>void}) {
  const [form,setForm]=useState<PostInput>(()=>post ? {slug:post.slug,title:post.title,excerpt:post.excerpt,category:post.category,body:post.body,published_on:post.published_on,status:post.status} : {slug:"",title:"",excerpt:"",category:"生活随笔",body:"",published_on:new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Shanghai"}).format(new Date()),status:"draft"});
  const [saved,setSaved]=useState(post);
  const [preview,setPreview]=useState<"off"|"split"|"full">("off");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [dirty,setDirty]=useState(false);
  const errorRef=useRef<HTMLParagraphElement>(null);
  // Every edit is mirrored to this browser, so a refresh, a closed tab or a failed save never loses writing.
  const [backup,setBackup]=useState<Backup|null>(null);
  useEffect(()=>{const found=readBackup(post?.id,form);if(found)queueMicrotask(()=>setBackup(found));},[]);// eslint-disable-line react-hooks/exhaustive-deps -- only on open
  useEffect(()=>{if(!dirty)return;const timer=setTimeout(()=>{try{localStorage.setItem(backupKey(saved?.id),JSON.stringify({form,at:Date.now()}));}catch{/* storage full or disabled: saving still works */}},600);return()=>clearTimeout(timer);},[form,dirty,saved?.id]);
  useEffect(()=>{if(!dirty)return;const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();};window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);},[dirty]);
  const stats=measure(form.body);
  useEffect(()=>{if(error){errorRef.current?.focus({preventScroll:true});errorRef.current?.scrollIntoView({behavior:"smooth",block:"center"});}},[error]);
  function change(key: keyof PostInput,value:string) {setForm({...form,[key]:value});setDirty(true);setMessage("");}
  function close() {if(!dirty || window.confirm("这篇文章还有未保存的修改，确定返回列表吗？")) onClose();}
  async function save(status:Status) {
    if(busy) return;setBusy(true);setError("");setMessage("");
    try {
      const prepared=validatePost({...form,status,slug:normalizeArticleSlug(form.slug)||`article-${crypto.randomUUID().replaceAll("-","").slice(0,12)}`});
      setForm(current=>({...current,slug:prepared.slug,excerpt:prepared.excerpt}));
      const data=await studioFetch<{post:Post}>(saved?`/api/admin/posts/${saved.id}`:"/api/admin/posts",{method:saved?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...prepared,...(saved?{updated_at:saved.updated_at}:{})})});
      setSaved(data.post);setForm({...prepared,status});setDirty(false);onSave(data.post);
      try{localStorage.removeItem(backupKey(saved?.id));localStorage.removeItem(backupKey(data.post.id));}catch{}setBackup(null);
      setMessage(status==="published"?"文章已发布，网站已同步更新。":status==="archived"?"已移入回收站，可以恢复为草稿。":"草稿已保存，仅你可见。");
    } catch(error) {setError(error instanceof Error?error.message:"保存失败。");} finally {setBusy(false);}
  }
  async function importBody(event:ChangeEvent<HTMLInputElement>) {
    const file=event.target.files?.[0];event.target.value="";if(!file)return;
    if(file.size>400000){setError("导入文件请控制在 400 KB 以内。");return;}
    try {const raw=(await file.text()).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,"");change("body",raw);}catch{setError("无法读取文件，请重新选择。");}
  }
  return <section className="studio-editor"><div className="studio-editor-heading"><button className="text-link" onClick={close}>← 文章列表</button><span className="eyebrow">{stats.count} 字 · 约 {stats.minutes} 分钟 · {dirty?"有未保存的修改（已在本机备份）":saved?"已保存":"新文章"}</span></div><div className="studio-editor-title"><h2>{saved?"继续写下去。":"留下一篇新文字。"}</h2><div className="studio-preview-modes" role="group" aria-label="预览方式">{([["off","编辑"],["split","分屏预览"],["full","全幅预览"]] as const).map(([id,name])=><button key={id} aria-pressed={preview===id} onClick={()=>setPreview(id)}>{name}</button>)}</div></div>
    {backup&&<div className="studio-restore" role="status"><p>发现 {new Intl.DateTimeFormat("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}).format(backup.at)} 自动保存在本机、尚未保存的内容。</p><button className="solid-button" onClick={()=>{setForm(backup.form);setDirty(true);setBackup(null);}}>恢复这份内容</button><button className="text-link" onClick={()=>{try{localStorage.removeItem(backupKey(post?.id));}catch{}setBackup(null);}}>丢弃</button></div>}
    {error && <p ref={errorRef} tabIndex={-1} className="auth-error" role="alert">{error}</p>}{message && <p className="journey-notice" role="status">{message}</p>}
    {(()=>{const article=<article className="studio-preview"><span className="eyebrow">当前内容预览 / {form.category}</span><h1>{form.title||"尚未填写标题"}</h1><p className="article-lead">{form.excerpt}</p><ArticleBody body={form.body}/></article>;const editor=<div className="studio-fields"><label>发布栏目<select value={form.category===ELAINA_CATEGORY?"elaina":"writing"} onChange={e=>change("category",e.target.value==="elaina"?ELAINA_CATEGORY:"生活随笔")}><option value="writing">Writing · 写作</option><option value="elaina">Aesthetics · elaina&apos;s space</option></select><small>选择 elaina&apos;s space 后，发布的图文将出现在动漫空间。</small></label><label>文章标题<input maxLength={180} value={form.title} onChange={e=>change("title",e.target.value)} placeholder="写下一个标题"/></label><div className="studio-field-pair"><label>网址标识（可选）<input maxLength={120} value={form.slug} onChange={e=>change("slug",e.target.value)} placeholder="留空自动生成" onBlur={()=>{const slug=normalizeArticleSlug(form.slug);if(slug!==form.slug)change("slug",slug);}}/><small>可留空自动生成；英文空格会自动转为短横线，例如 memory of high school → memory-of-high-school。</small></label>{form.category!==ELAINA_CATEGORY&&<label>小主题<TopicSelect scope="writing" value={form.category} onChange={value=>change("category",value)}/></label>}</div><label>文章摘要（可选）<textarea rows={3} maxLength={500} value={form.excerpt} onChange={e=>change("excerpt",e.target.value)} placeholder="留空时，自动截取正文作为摘要。"/></label><div className="studio-field-pair"><label>展示日期<input type="date" value={form.published_on} onChange={e=>change("published_on",e.target.value)}/><small>用于文章排序；选择未来日期不会自动定时发布。</small></label><label className="studio-import">导入正文<input type="file" accept=".md,.txt,text/plain,text/markdown" onChange={importBody}/><small>可选择 Markdown / TXT；导入会替换当前正文。</small></label></div><label>正文<textarea className="studio-body-input" rows={18} maxLength={100000} value={form.body} onChange={e=>change("body",e.target.value)} placeholder="从一个句子开始。段落之间留空行；## 表示小标题。"/><small>支持 Markdown 标题、粗体、表格、代码、链接和图片；$...$ 为行内公式，$$...$$ 为独立 LaTeX 公式。不执行原始 HTML。</small></label><ArticleImagePicker onInsert={markdown=>change("body",`${form.body.trimEnd()}\n\n${markdown}\n\n`)}/></div>;return preview==="full"?article:preview==="split"?<div className="studio-split">{editor}<div className="studio-split-preview" data-lenis-prevent>{article}</div></div>:editor;})()}
    <div className="studio-save-actions"><button data-shortcut="save" className="solid-button" disabled={busy} onClick={()=>save("draft")}>{busy?"正在保存…":form.status==="published"?"撤回并保存草稿":"保存草稿"}</button><button data-shortcut="publish" data-published={form.status==="published"?"true":undefined} className="outline-button" disabled={busy} onClick={()=>save("published")}>{form.status==="published"?"更新已发布文章":"发布文章 ↗"}</button>{saved?.status==="published"&&<Link className="text-link" href={saved.category===ELAINA_CATEGORY?`/aesthetics/elaina/${saved.slug}`:`/writing/${saved.slug}`} target="_blank">查看公开页面 ↗</Link>}{saved && <Link className="text-link" href={`/admin/preview/${saved.id}`} target="_blank">打开已保存预览 ↗</Link>}{saved && form.status!=="archived" && <button className="studio-archive" disabled={busy} onClick={()=>save("archived")}>移入回收站</button>}<ShortcutHint/></div>
  </section>;
}
