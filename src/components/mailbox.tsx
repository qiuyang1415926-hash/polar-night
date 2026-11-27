"use client";
import {memberAvatarUrl} from "@/lib/community/types";
import Image from 'next/image';
import Link from 'next/link';
import {useEffect,useRef,useState,type CSSProperties,type FormEvent} from 'react';
import type {Letter,LetterComment,MemberProfile} from '@/lib/community/types';
import {compressPhoto} from '@/lib/client-image';
import {studioFetch} from './admin/api';
import {LinkedText} from './linked-text';
import {useLocale} from './locale-provider';
import {formatDay,translator} from '@/lib/i18n';

/** The mailbox is a wall of postcards anyone can write: short, playful, picture-first, unlike the dated
 *  journal or long-form writing. Visitors post under a nickname, comment under any card, and can attach a photo.
 *  Stamp, colour and tilt come from the letter id, so a card always looks the same without storing anything extra. */
const STAMPS=['🌙','⭐','🪐','🌌','☄️','🌠','🐋','🌻','🍵','📷','🎐','🦊'];
const PROMPT_MARK='✦ ';
const PROMPTS:[string,string][]=[
 ['今晚的天空是什么样？','What does the sky look like tonight?'],
 ['最近让我笑出来的一件小事','A small thing that made me smile lately'],
 ['送给读到这张的人一首歌','A song for whoever reads this'],
 ['一本想塞进陌生人口袋的书','A book I would slip into a stranger’s pocket'],
 ['我正在哪里写下这张','Where I am writing this from'],
 ['给一年后路过的人留一句话','A line for someone passing by a year from now'],
 ['最近在好奇什么','Something I am curious about lately'],
 ['一个我喜欢的词，和喜欢它的理由','A word I love, and why'],
 ['此刻窗外有什么','What is outside my window right now'],
 ['今天最好的一个瞬间','The best moment of today'],
];
function hash(text:string){let value=2166136261;for(const char of text){value^=char.charCodeAt(0);value=Math.imul(value,16777619);}return value>>>0;}
const look=(id:string)=>{const h=hash(id);return {stamp:STAMPS[h%STAMPS.length],hue:(h>>4)%6,tilt:((h>>8)%7-3)*.6};};
/** "✦ question\nanswer" → the prompt the visitor answered, shown as a label on the card. */
function splitPrompt(message:string){if(!message.startsWith(PROMPT_MARK))return {prompt:'',body:message};const end=message.indexOf('\n');return end<0?{prompt:message.slice(2),body:''}:{prompt:message.slice(2,end).trim(),body:message.slice(end+1).trim()};}
function pickPrompts(seed:number){const out:number[]=[];let value=seed;while(out.length<3){value=(Math.imul(value,1103515245)+12345)>>>0;const index=value%PROMPTS.length;if(!out.includes(index))out.push(index);}return out;}
function postmark(iso:string){const date=new Date(iso);return Number.isNaN(date.getTime())?'':date.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}).toUpperCase();}

const NAME_KEY='mailbox-name';
type Sender={owner:boolean;name:string;setName:(value:string)=>void};
/** Shrinks a photo in the browser (≤350 KB WebP), so posting is quick and the wall loads fast. */
async function preparePhoto(file:File){try{return await compressPhoto(file);}catch(error){if(file.size<=3*1024*1024&&/\.(jpe?g|png|webp)$/i.test(file.name))return file;throw error;}}
const authorName=(item:{guest_name:string|null;profile:MemberProfile|null},fallback:string)=>item.guest_name||item.profile?.display_name||fallback;

function Avatar({item,who,size}:{item:{profile:MemberProfile|null};who:string;size:number}){
 const [broken,setBroken]=useState(false);const t=translator(useLocale());
 return <div className="letter-avatar">{item.profile?.avatar_path&&!broken?<Image unoptimized src={memberAvatarUrl(item.profile)} alt={t(`${who}的头像`,`${who}’s avatar`)} width={size} height={size} loading="lazy" decoding="async" onError={()=>setBroken(true)}/>:<span>{Array.from(who)[0]}</span>}</div>;
}
function NameField({sender,id}:{sender:Sender;id:string}){const t=translator(useLocale());if(sender.owner)return null;return <label className="postcard-name" htmlFor={id}><span>{t('署名','Name')}</span><input id={id} maxLength={40} required placeholder={t('你的昵称','Your nickname')} value={sender.name} onChange={event=>sender.setName(event.target.value)} autoComplete="nickname"/></label>;}
/** Hidden from people; bots that fill every field give themselves away. */
const Honeypot=()=><input className="sr-only" tabIndex={-1} aria-hidden="true" autoComplete="off" name="website" defaultValue=""/>;

function Comments({letter,sender,busy,onHide}:{letter:Letter;sender:Sender;busy:boolean;onHide:(comment:LetterComment)=>void}){
 const locale=useLocale(),t=translator(locale);const [open,setOpen]=useState(false),[items,setItems]=useState(letter.comments??[]),[text,setText]=useState(''),[image,setImage]=useState<File|null>(null),[preview,setPreview]=useState(''),[sending,setSending]=useState(false),[error,setError]=useState('');const file=useRef<HTMLInputElement>(null);
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 async function pick(chosen:File|undefined){if(!chosen)return;setError('');try{const ready=await preparePhoto(chosen);setImage(ready);setPreview(URL.createObjectURL(ready));}catch(error){setError((error as Error).message);}}
 async function send(event:FormEvent<HTMLFormElement>){event.preventDefault();if(sending)return;setSending(true);setError('');try{const form=new FormData(event.currentTarget);form.set('message',text);if(!sender.owner)form.set('name',sender.name.trim());if(image)form.set('file',image);const data=await studioFetch<{comment:LetterComment}>(`/api/mailbox/${letter.id}/comments`,{method:'POST',body:form});setItems(current=>[...current,data.comment]);setText('');setImage(null);setPreview('');}catch(error){setError((error as Error).message);}finally{setSending(false);}}
 async function hide(comment:LetterComment){try{await studioFetch(`/api/mailbox/comments/${comment.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:'hidden'})});setItems(current=>current.filter(item=>item.id!==comment.id));onHide(comment);}catch(error){setError((error as Error).message);}}
 return <div className="postcard-comments">
  <button type="button" className="postcard-comments-toggle" aria-expanded={open} onClick={()=>setOpen(value=>!value)}>💬 {items.length?items.length:t('评论','Comment')}</button>
  {open&&<>
   {items.length>0&&<ol>{items.map(comment=>{const who=authorName(comment,t('旅人','Traveller'));return <li key={comment.id}>
    <Avatar item={comment} who={who} size={48}/>
    <div><p><strong>{who}</strong><time dateTime={comment.created_at}>{formatDay(comment.created_at,locale)}</time></p>
     {comment.message&&<p className="postcard-comment-text">{comment.author_id?<LinkedText text={comment.message}/>:comment.message}</p>}
     {comment.image_path&&<a className="postcard-comment-photo" href={`/api/mailbox/comments/${comment.id}/image`} target="_blank" rel="noopener noreferrer"><Image unoptimized src={`/api/mailbox/comments/${comment.id}/image`} alt={comment.message.slice(0,120)||t('评论里的照片','A photo in a comment')} width={480} height={360} loading="lazy" decoding="async"/></a>}
    </div>
    {sender.owner&&<button type="button" className="text-link" disabled={busy} onClick={()=>hide(comment)}>{t('取下','Hide')}</button>}
   </li>;})}</ol>}
   <form className="postcard-comment-form" onSubmit={send}>
    <Honeypot/>
    <NameField sender={sender} id={`comment-name-${letter.id}`}/>
    <label className="sr-only" htmlFor={`comment-${letter.id}`}>{t('评论','Comment')}</label>
    <textarea id={`comment-${letter.id}`} rows={2} maxLength={1000} placeholder={t('说点什么…','Say something…')} value={text} onChange={event=>setText(event.target.value)} disabled={sending}/>
    {preview&&<div className="letter-preview"><Image unoptimized src={preview} alt={t('待发送的照片','Photo to send')} width={480} height={360}/><button type="button" className="window-x" aria-label={t('移除照片','Remove photo')} onClick={()=>{setImage(null);setPreview('');}}>×</button></div>}
    <div><button type="button" className="outline-button" onClick={()=>file.current?.click()} disabled={sending} aria-label={t('附一张照片','Attach a photo')}>📷</button><button className="solid-button" disabled={sending||(!text.trim()&&!image)||(!sender.owner&&!sender.name.trim())}>{sending?t('正在发送…','Sending…'):t('发送','Send')}</button></div>
    <input className="sr-only" ref={file} type="file" accept=".jpg,.jpeg,.png,.webp" tabIndex={-1} aria-hidden="true" onChange={event=>{const chosen=event.target.files?.[0];event.target.value='';pick(chosen);}}/>
    {error&&<p className="auth-error" role="alert">{error}</p>}
   </form>
  </>}
 </div>;
}

export function Mailbox({initial,userId,loadError=''}:{initial:Letter[];userId:string|null;loadError?:string}){
 const locale=useLocale(),t=translator(locale);const owner=userId!==null;const [letters,setLetters]=useState(initial),[profile,setProfile]=useState<MemberProfile|null>(null),[guest,setGuest]=useState(''),[message,setMessage]=useState(''),[image,setImage]=useState<File|null>(null),[preview,setPreview]=useState(''),[error,setError]=useState(loadError),[notice,setNotice]=useState(''),[operation,setOperation]=useState<'publish'|'withdraw'|'load'|null>(null),[page,setPage]=useState(0),[more,setMore]=useState(initial.length===20);const file=useRef<HTMLInputElement>(null);const busy=operation!==null;
 const [prompt,setPrompt]=useState(''),[seed,setSeed]=useState(initial.length*7919+1),[picked,setPicked]=useState<string|null>(null),[sent,setSent]=useState<string|null>(null);
 const draft=prompt?`${PROMPT_MARK}${prompt}\n${message}`:message;
 useEffect(()=>{try{const saved=localStorage.getItem(NAME_KEY);if(saved)queueMicrotask(()=>setGuest(saved));}catch{/* private mode */}},[]);
 const sender:Sender={owner,name:guest,setName:value=>{setGuest(value);try{localStorage.setItem(NAME_KEY,value);}catch{/* private mode */}}};
 useEffect(()=>{if(!userId)return;let active=true;studioFetch<{profile:MemberProfile}>('/api/account/profile').then(data=>{if(active)setProfile(data.profile);}).catch(()=>{});return()=>{active=false;};},[userId]);useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 async function send(event:FormEvent<HTMLFormElement>){event.preventDefault();if(busy)return;setOperation('publish');setError('');setNotice('');try{const form=new FormData(event.currentTarget);form.set('message',draft);if(!owner)form.set('name',guest.trim());if(image)form.set('file',image);const data=await studioFetch<{letter:Letter}>('/api/mailbox',{method:'POST',body:form});setLetters(current=>[data.letter,...current]);setSent(data.letter.id);setMessage('');setPrompt('');setImage(null);setPreview('');setNotice(t('明信片已寄出，贴上墙了。','Postcard sent and on the wall.'));}catch(error){setError((error as Error).message);}finally{setOperation(null);}}
 async function withdraw(id:string){if(busy)return;setOperation('withdraw');setNotice('');setError('');try{await studioFetch(`/api/mailbox/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:'hidden'})});setLetters(current=>current.filter(item=>item.id!==id));setNotice(t('明信片已取下。','Postcard taken down.'));}catch(error){setError((error as Error).message);}finally{setOperation(null);}}
 async function load(){if(busy)return;setOperation('load');setNotice('');setError('');try{const data=await studioFetch<{letters:Letter[]}>(`/api/mailbox?page=${page+1}`);setPage(value=>value+1);setMore(data.letters.length===20);setLetters(current=>[...current,...data.letters.filter(item=>!current.some(existing=>existing.id===item.id))]);}catch(error){setError((error as Error).message);}finally{setOperation(null);}}
 async function pick(chosen:File|undefined){if(!chosen)return;setError('');setNotice('');try{const ready=await preparePhoto(chosen);setImage(ready);setPreview(URL.createObjectURL(ready));}catch(error){setError((error as Error).message);}}
 function drawRandom(){if(!letters.length)return;const pool=letters.length>1?letters.filter(item=>item.id!==picked):letters;const choice=pool[Math.floor(Math.random()*pool.length)];setPicked(choice.id);document.getElementById(`postcard-${choice.id}`)?.scrollIntoView({behavior:'smooth',block:'center'});}
 const name=owner?profile?.display_name||t('旅人','Traveller'):guest.trim()||t('路过的你','You'),myStamp=look(userId??(guest||'guest')).stamp;

 return <section className="mailbox-content postcard-corner">
  <form className="postcard-compose" onSubmit={send}>
   <Honeypot/>
   <div className="postcard-prompts"><span>{t('不知道写什么？挑一个小问题：','Need an idea? Pick a little question:')}</span>{pickPrompts(seed).map(index=>{const text=t(...PROMPTS[index]);return <button type="button" key={index} aria-pressed={prompt===text} onClick={()=>setPrompt(current=>current===text?'':text)}>{text}</button>;})}<button type="button" className="postcard-reroll" onClick={()=>setSeed(value=>value+1)} aria-label={t('换一组问题','Other questions')}>🎲</button></div>
   <div className="postcard-paper">
    <div className="postcard-write">
     {prompt&&<p className="postcard-prompt-tag">{PROMPT_MARK}{prompt}<button type="button" onClick={()=>setPrompt('')} aria-label={t('不回答这个问题','Drop this question')}>×</button></p>}
     <label className="sr-only" htmlFor="letter-message">{t('留言','Message')}</label>
     <textarea id="letter-message" maxLength={2000-(prompt?prompt.length+3:0)} rows={6} placeholder={prompt?t('写下回答…','Your answer…'):t('写点什么，或者贴一张照片…','Write something, or add a photo…')} value={message} onChange={event=>{setMessage(event.target.value);setNotice('');}} disabled={busy}/>
     {preview&&<div className="letter-preview"><Image unoptimized src={preview} alt={t('待寄出的照片','Photo to send')} width={800} height={600}/><button type="button" className="window-x" aria-label={t('移除待上传照片','Remove photo')} disabled={busy} onClick={()=>{setImage(null);setPreview('');setNotice('');}}>×</button></div>}
    </div>
    <div className="postcard-address">
     <span className="postcard-stamp" aria-hidden="true">{myStamp}</span>
     <p aria-hidden="true"><small>To</small>{t('路过的人','Whoever passes by')}</p>
     {owner?<p aria-hidden="true"><small>From</small>{name}</p>:<p><label htmlFor="letter-name"><small>From</small></label><input id="letter-name" className="postcard-from" maxLength={40} required placeholder={t('你的昵称','Your nickname')} value={guest} onChange={event=>sender.setName(event.target.value)} autoComplete="nickname" disabled={busy}/></p>}
    </div>
   </div>
   <div className="letter-compose-actions postcard-actions"><button type="button" className="outline-button" disabled={busy} onClick={()=>file.current?.click()}>📷 {image?t('换一张照片','Change photo'):t('贴一张照片','Add a photo')}</button>{owner&&<Link className="postcard-who" href="/account">{profile?.display_name?t('署名：','Signed: ')+profile.display_name:t('设置昵称与头像','Set a name and avatar')}</Link>}<span>{draft.length} / 2000</span><button className="solid-button" disabled={busy||(!message.trim()&&!image)||(!owner&&!guest.trim())}>{operation==='publish'?t('正在投递…','Posting…'):t('寄出 ✉','Send it ✉')}</button></div>
   <input className="sr-only" ref={file} type="file" accept=".jpg,.jpeg,.png,.webp" tabIndex={-1} aria-hidden="true" onChange={event=>{const chosen=event.target.files?.[0];event.target.value='';pick(chosen);}}/>
   <p className="compose-disclosure">{t('写下的内容、昵称和照片会公开展示。','Everything you post, your nickname and photos are shown publicly.')}</p>
  </form>

  {error&&<p className="auth-error" role="alert">{error}</p>}{notice&&<p role="status" className="letter-notice">{notice}</p>}

  {letters.length>0&&<div className="postcard-toolbar"><p><strong>{letters.length}{more?'+':''}</strong> {t('张明信片贴在墙上',letters.length===1&&!more?'postcard on the wall':'postcards on the wall')}</p><button type="button" className="outline-button" onClick={drawRandom}>🎲 {t('随手抽一张','Pull a random one')}</button></div>}
  <div className="postcard-wall">{letters.map((letter,index)=>{const {stamp,hue,tilt}=look(letter.id),{prompt:asked,body}=splitPrompt(letter.message),who=authorName(letter,t('旅人','Traveller'));return <article id={`postcard-${letter.id}`} className={`postcard${picked===letter.id?' is-picked':''}${sent===letter.id?' is-new':''}${letter.image_path?' has-photo':''}`} key={letter.id} style={{'--hue':hue,'--tilt':`${tilt}deg`,'--i':Math.min(index,12)} as CSSProperties}>
   {letter.image_path&&<a className="postcard-photo" href={`/api/mailbox/${letter.id}/image`} target="_blank" rel="noopener noreferrer"><Image unoptimized src={`/api/mailbox/${letter.id}/image`} alt={body.slice(0,160)||t('明信片上的照片','A photo on a postcard')} width={1200} height={900} loading={index<3?'eager':'lazy'} decoding="async"/></a>}
   <span className="postcard-stamp" aria-hidden="true">{stamp}</span>
   <span className="postcard-postmark" aria-hidden="true">{postmark(letter.created_at)}</span>
   {asked&&<p className="postcard-asked">{PROMPT_MARK}{asked}</p>}
   {/* Guests' links stay plain text, so the wall cannot be used to spread links. */}
   {body&&<p className="postcard-body">{letter.author_id?<LinkedText text={body}/>:body}</p>}
   <footer><Avatar item={letter} who={who} size={56}/><div><strong>— {who}</strong><time dateTime={letter.created_at}>{formatDay(letter.created_at,locale)}</time></div>{owner&&<button disabled={busy} onClick={()=>withdraw(letter.id)} className="text-link">{t('取下','Take down')}</button>}</footer>
   <Comments letter={letter} sender={sender} busy={busy} onHide={()=>setNotice(t('评论已取下。','Comment hidden.'))}/>
  </article>;})}</div>
  {!letters.length&&!error&&<div className="mailbox-empty"><p>{t('墙上还空着，第一张明信片留给你。','The wall is still empty. The first postcard is yours.')}</p></div>}
  {more&&<button className="outline-button" disabled={busy} onClick={load}>{t('再看几张','Show a few more')}</button>}
 </section>;
}
