"use client";
import {memberAvatarUrl} from "@/lib/community/types";
import Image from 'next/image';
import Link from 'next/link';
import {useEffect,useRef,useState,type CSSProperties,type FormEvent} from 'react';
import type {Letter,MemberProfile} from '@/lib/community/types';
import {studioFetch} from './admin/api';
import {LinkedText} from './linked-text';
import {useLocale} from './locale-provider';
import {formatDay,translator} from '@/lib/i18n';

/** The mailbox is a wall of postcards the author sends out to whoever passes by — short, playful, picture-first,
 *  unlike the dated journal or long-form writing. Visitors read them and can pull one at random.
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

export function Mailbox({initial,userId,loadError=''}:{initial:Letter[];userId:string|null;loadError?:string}){
 const locale=useLocale(),t=translator(locale);const [letters,setLetters]=useState(initial),[profile,setProfile]=useState<MemberProfile|null>(null),[message,setMessage]=useState(''),[image,setImage]=useState<File|null>(null),[preview,setPreview]=useState(''),[error,setError]=useState(loadError),[notice,setNotice]=useState(''),[operation,setOperation]=useState<'publish'|'withdraw'|'load'|null>(null),[page,setPage]=useState(0),[more,setMore]=useState(initial.length===20);const file=useRef<HTMLInputElement>(null);const busy=operation!==null;
 const [prompt,setPrompt]=useState(''),[seed,setSeed]=useState(initial.length*7919+1),[picked,setPicked]=useState<string|null>(null),[sent,setSent]=useState<string|null>(null);
 const draft=prompt?`${PROMPT_MARK}${prompt}\n${message}`:message;
 useEffect(()=>{if(!userId)return;let active=true;studioFetch<{profile:MemberProfile}>('/api/account/profile').then(data=>{if(active)setProfile(data.profile);}).catch(()=>{});return()=>{active=false;};},[userId]);useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 async function send(event:FormEvent){event.preventDefault();if(busy)return;setOperation('publish');setError('');setNotice('');try{if(image&&image.size>3*1024*1024)throw Error(t('照片请控制在 3 MB 以内。','Please keep photos under 3 MB.'));const form=new FormData();form.set('message',draft);if(image)form.set('file',image);const data=await studioFetch<{letter:Letter}>('/api/mailbox',{method:'POST',body:form});setLetters(current=>[data.letter,...current]);setSent(data.letter.id);setMessage('');setPrompt('');setImage(null);setPreview('');setNotice(t('明信片已寄出，盖好邮戳贴上墙了。','Postcard sent: stamped, postmarked and on the wall.'));}catch(error){setError((error as Error).message);}finally{setOperation(null);}}
 async function withdraw(id:string){if(busy)return;setOperation('withdraw');setNotice('');setError('');try{await studioFetch(`/api/mailbox/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:'hidden'})});setLetters(current=>current.filter(item=>item.id!==id));setNotice(t('明信片已取下。','Postcard taken down.'));}catch(error){setError((error as Error).message);}finally{setOperation(null);}}
 async function load(){if(busy)return;setOperation('load');setNotice('');setError('');try{const data=await studioFetch<{letters:Letter[]}>(`/api/mailbox?page=${page+1}`);setPage(value=>value+1);setMore(data.letters.length===20);setLetters(current=>[...current,...data.letters.filter(item=>!current.some(existing=>existing.id===item.id))]);}catch(error){setError((error as Error).message);}finally{setOperation(null);}}
 function drawRandom(){if(!letters.length)return;const pool=letters.length>1?letters.filter(item=>item.id!==picked):letters;const choice=pool[Math.floor(Math.random()*pool.length)];setPicked(choice.id);document.getElementById(`postcard-${choice.id}`)?.scrollIntoView({behavior:'smooth',block:'center'});}
 const name=profile?.display_name||t('旅人','Traveller'),myStamp=look(userId??'guest').stamp;

 return <section className="mailbox-content postcard-corner">
  {userId?<form className="postcard-compose" onSubmit={send}>
   <div className="postcard-prompts"><span>{t('不知道写什么？挑一个小问题：','Need an idea? Pick a little question:')}</span>{pickPrompts(seed).map(index=>{const text=t(...PROMPTS[index]);return <button type="button" key={index} aria-pressed={prompt===text} onClick={()=>setPrompt(current=>current===text?'':text)}>{text}</button>;})}<button type="button" className="postcard-reroll" onClick={()=>setSeed(value=>value+1)} aria-label={t('换一组问题','Other questions')}>🎲</button></div>
   <div className="postcard-paper">
    <div className="postcard-write">
     {prompt&&<p className="postcard-prompt-tag">{PROMPT_MARK}{prompt}<button type="button" onClick={()=>setPrompt('')} aria-label={t('不回答这个问题','Drop this question')}>×</button></p>}
     <label className="sr-only" htmlFor="letter-message">{t('留言','Message')}</label>
     <textarea id="letter-message" maxLength={2000-(prompt?prompt.length+3:0)} rows={6} placeholder={prompt?t('写下回答…','Your answer…'):t('写几句给路过的人，或者贴一张照片…','A few words for whoever passes by, or a photo…')} value={message} onChange={event=>{setMessage(event.target.value);setNotice('');}} disabled={busy}/>
     {preview&&<div className="letter-preview"><Image unoptimized src={preview} alt={t('待寄出的照片','Photo to send')} width={800} height={600}/><button type="button" className="window-x" aria-label={t('移除待上传照片','Remove photo')} disabled={busy} onClick={()=>{setImage(null);setPreview('');setNotice('');}}>×</button></div>}
    </div>
    <div className="postcard-address" aria-hidden="true">
     <span className="postcard-stamp">{myStamp}</span>
     <p><small>To</small>{t('路过的你','Whoever passes by')}</p>
     <p><small>From</small>{name}</p>
    </div>
   </div>
   <div className="letter-compose-actions postcard-actions"><button type="button" className="outline-button" disabled={busy} onClick={()=>file.current?.click()}>📷 {image?t('换一张照片','Change photo'):t('贴一张照片','Add a photo')}</button><Link className="postcard-who" href="/account">{profile?.display_name?t('署名：','Signed: ')+profile.display_name:t('设置昵称与头像','Set a name and avatar')}</Link><span>{draft.length} / 2000</span><button className="solid-button" disabled={busy||(!message.trim()&&!image)}>{operation==='publish'?t('正在投递…','Posting…'):t('寄出 ✉','Send it ✉')}</button></div>
   <input className="sr-only" ref={file} type="file" accept=".jpg,.jpeg,.png,.webp" aria-label={t('选择留言照片','Choose a photo')} onChange={event=>{const image=event.target.files?.[0];event.target.value='';if(!image)return;if(image.size>3*1024*1024){setError(t('照片请控制在 3 MB 以内。','Please keep photos under 3 MB.'));return;}setError('');setNotice('');setImage(image);setPreview(URL.createObjectURL(image));}}/>
   <p className="compose-disclosure">{t('明信片、昵称、头像与照片会公开展示。照片支持 JPEG、PNG、WebP，最多 3 MB。','Postcards, names, avatars and photos are shown publicly. Photos: JPEG, PNG or WebP, up to 3 MB.')}</p>
  </form>:<div className="postcard-invite"><span className="postcard-stamp" aria-hidden="true">💌</span><div><p>{t('这些明信片，是寄给路过的你的。','These postcards are addressed to you, whoever you are.')}</p><p className="quiet-note">{t('几句话、一张照片、一个小问题的回答。随手抽一张，就当是今天收到的信。','A few words, a photo, an answer to a little question. Pull one at random and keep it as today’s mail.')}</p></div>{letters.length>0&&<button type="button" className="solid-button" onClick={drawRandom}>🎲 {t('抽一张给我','Pull one for me')}</button>}</div>}

  {error&&<p className="auth-error" role="alert">{error}</p>}{notice&&<p role="status" className="letter-notice">{notice}</p>}

  {letters.length>0&&<div className="postcard-toolbar"><p><strong>{letters.length}{more?'+':''}</strong> {t('张明信片贴在墙上',letters.length===1&&!more?'postcard on the wall':'postcards on the wall')}</p>{userId&&<button type="button" className="outline-button" onClick={drawRandom}>🎲 {t('随手抽一张','Pull a random one')}</button>}</div>}
  <div className="postcard-wall">{letters.map((letter,index)=>{const {stamp,hue,tilt}=look(letter.id),{prompt:asked,body}=splitPrompt(letter.message),who=letter.profile?.display_name||t('旅人','Traveller');return <article id={`postcard-${letter.id}`} className={`postcard${picked===letter.id?' is-picked':''}${sent===letter.id?' is-new':''}${letter.image_path?' has-photo':''}`} key={letter.id} style={{'--hue':hue,'--tilt':`${tilt}deg`,'--i':Math.min(index,12)} as CSSProperties}>
   {letter.image_path&&<a className="postcard-photo" href={`/api/mailbox/${letter.id}/image`} target="_blank" rel="noopener noreferrer"><Image unoptimized src={`/api/mailbox/${letter.id}/image`} alt={body.slice(0,160)||t('访客寄来的照片','A photo sent by a visitor')} width={1200} height={900}/></a>}
   <span className="postcard-stamp" aria-hidden="true">{stamp}</span>
   <span className="postcard-postmark" aria-hidden="true">{postmark(letter.created_at)}</span>
   {asked&&<p className="postcard-asked">{PROMPT_MARK}{asked}</p>}
   {body&&<p className="postcard-body"><LinkedText text={body}/></p>}
   <footer><div className="letter-avatar">{letter.profile?.avatar_path?<Image unoptimized src={memberAvatarUrl(letter.profile)} alt={t(`${who}的头像`,`${who}’s avatar`)} width={56} height={56}/>:<span>{Array.from(who)[0]}</span>}</div><div><strong>— {who}</strong><time dateTime={letter.created_at}>{formatDay(letter.created_at,locale)}</time></div>{letter.author_id===userId&&<button disabled={busy} onClick={()=>withdraw(letter.id)} className="text-link">{t('取下','Take down')}</button>}</footer>
  </article>;})}</div>
  {!letters.length&&!error&&<div className="mailbox-empty"><p>{t('墙上还空着，第一张明信片留给你。','The wall is still empty. The first postcard is yours.')}</p><span>Somewhere, a light is waiting.</span></div>}
  {more&&<button className="outline-button" disabled={busy} onClick={load}>{t('再看几张','Show a few more')}</button>}
 </section>;
}
