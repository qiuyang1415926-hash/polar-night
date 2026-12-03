"use client";
import {memberAvatarUrl} from "@/lib/community/types";
import Image from 'next/image';
import Link from 'next/link';
import {useEffect,useRef,useState,type CSSProperties,type FormEvent,type KeyboardEvent} from 'react';
import type {Letter,LetterComment,MemberProfile} from '@/lib/community/types';
import {compressPhoto} from '@/lib/client-image';
import {studioFetch} from './admin/api';
import {LinkedText} from './linked-text';
import {FutureLetter,Journey,LetterSky,PlanetStamp} from './mailbox-extras';
import {useLocale} from './locale-provider';
import {useSignedInUser} from './use-owner';
import {AskMe} from './mailbox-ask';
import {DoodlePad} from './mailbox-doodle';
import {formatDay,translator} from '@/lib/i18n';
import {deviceId,readReacted,rememberReacted} from '@/lib/community/device';
import {PROMPT_THEMES,REACTIONS,buildBank,dailyPrompt,flatten,pickPrompts,promptKey,type CustomPrompt,type PromptTheme,type ReactionKind} from '@/lib/mailbox-prompts';

/** The mailbox is a wall of postcards anyone can write: short, playful, picture-first, unlike the dated
 *  journal or long-form writing. Visitors post under a nickname, comment under any card, and can attach a photo.
 *  The planet stamp, colour and tilt come from the letter id, so a card always looks the same without storing anything extra. */
const PROMPT_MARK='✦ ';
function hash(text:string){let value=2166136261;for(const char of text){value^=char.charCodeAt(0);value=Math.imul(value,16777619);}return value>>>0;}
const look=(id:string)=>{const h=hash(id);return {hue:(h>>4)%6,tilt:((h>>8)%7-3)*.6};};
/** "✦ question\nanswer" → the prompt the visitor answered, shown as a label on the card. */
function splitPrompt(message:string){if(!message.startsWith(PROMPT_MARK))return {prompt:'',body:message};const end=message.indexOf('\n');return end<0?{prompt:message.slice(2),body:''}:{prompt:message.slice(2,end).trim(),body:message.slice(end+1).trim()};}
/** One item at random (undefined for an empty list). */
const anyOf=<T,>(list:T[]):T|undefined=>list[Math.floor(Math.random()*list.length)];
function postmark(iso:string){const date=new Date(iso);return Number.isNaN(date.getTime())?'':date.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}).toUpperCase();}

const NAME_KEY='mailbox-name',DRAFT_KEY='mailbox-draft';
/** ⌘/Ctrl + Enter sends, as in most messaging apps. */
const sendOnShortcut=(event:KeyboardEvent<HTMLTextAreaElement>)=>{if(event.key==='Enter'&&(event.metaKey||event.ctrlKey)){event.preventDefault();event.currentTarget.form?.requestSubmit();}};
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


/** A quiet way to answer a postcard without writing anything: 🌙 read it, 🫂 a hug, and so on. */
function Reactions({letter}:{letter:Letter}){
 const t=translator(useLocale());const [counts,setCounts]=useState<Partial<Record<string,number>>>(letter.reactions??{}),[mine,setMine]=useState<ReadonlySet<string>>(new Set()),[pending,setPending]=useState<ReactionKind|null>(null),[error,setError]=useState('');
 useEffect(()=>{const prefix=`${letter.id}:`;const kinds=readReacted().filter(item=>item.startsWith(prefix)).map(item=>item.slice(prefix.length));if(kinds.length)queueMicrotask(()=>setMine(new Set(kinds)));},[letter.id]);
 async function toggle(kind:ReactionKind){
  if(pending)return;const was=mine.has(kind),before=counts[kind]??0;setPending(kind);setError('');
  const apply=(on:boolean,total:number)=>{setMine(current=>{const next=new Set(current);if(on)next.add(kind);else next.delete(kind);return next;});setCounts(current=>({...current,[kind]:total}));};
  apply(!was,Math.max(0,before+(was?-1:1)));
  try{const data=await studioFetch<{active:boolean;total:number}>(`/api/mailbox/${letter.id}/reactions`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,device:deviceId()})});apply(data.active,data.total);rememberReacted(`${letter.id}:${kind}`,data.active);}
  catch(error){apply(was,before);setError((error as Error).message);}finally{setPending(null);}
 }
 return <div className="postcard-reactions" role="group" aria-label={t('回应','Reactions')}>
  {REACTIONS.map(item=>{const count=counts[item.kind]??0,label=t(item.zh,item.en);return <button type="button" key={item.kind} className={count?'has-count':undefined} aria-pressed={mine.has(item.kind)} title={label} aria-label={count?`${label} ${count}`:label} disabled={pending===item.kind} onClick={()=>toggle(item.kind)}><span aria-hidden="true">{item.mark}</span>{count>0&&<small>{count}</small>}</button>;})}
  {error&&<p className="postcard-reaction-error" role="alert">{error}</p>}
 </div>;
}

function Comments({letter,sender,busy,onHide}:{letter:Letter;sender:Sender;busy:boolean;onHide:(comment:LetterComment)=>void}){
 const locale=useLocale(),t=translator(locale);const [open,setOpen]=useState(false),[items,setItems]=useState(letter.comments??[]),[text,setText]=useState(''),[image,setImage]=useState<File|null>(null),[preview,setPreview]=useState(''),[sending,setSending]=useState(false),[error,setError]=useState('');const file=useRef<HTMLInputElement>(null);
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 async function pick(chosen:File|undefined){if(!chosen)return;setError('');try{const ready=await preparePhoto(chosen);setImage(ready);setPreview(URL.createObjectURL(ready));}catch(error){setError((error as Error).message);}}
 async function send(event:FormEvent<HTMLFormElement>){event.preventDefault();if(sending)return;setSending(true);setError('');try{const form=new FormData(event.currentTarget);form.set('message',text);if(!sender.owner)form.set('name',sender.name.trim());if(image)form.set('file',image);const data=await studioFetch<{comment:LetterComment}>(`/api/mailbox/${letter.id}/comments`,{method:'POST',body:form});setItems(current=>[...current,data.comment]);setText('');setImage(null);setPreview('');}catch(error){setError((error as Error).message);}finally{setSending(false);}}
 async function hide(comment:LetterComment){try{await studioFetch(`/api/mailbox/comments/${comment.id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:'hidden'})});setItems(current=>current.filter(item=>item.id!==comment.id));onHide(comment);}catch(error){setError((error as Error).message);}}
 /* Only the blogger signs in, so a comment with an author is the blogger's reply: it stays in view even while the thread is folded. */
 const reply=[...items].reverse().find(item=>item.author_id);
 return <div className="postcard-comments">
  {!open&&reply&&<button type="button" className="postcard-reply-peek" onClick={()=>setOpen(true)}><span>{t('回信','Reply')}</span>{reply.message||t('一张照片','A photo')}</button>}
  <button type="button" className="postcard-comments-toggle" aria-expanded={open} onClick={()=>setOpen(value=>!value)}>💬 {items.length?items.length:t('评论','Comment')}</button>
  {open&&<>
   {items.length>0&&<ol>{items.map(comment=>{const who=authorName(comment,t('旅人','Traveller'));return <li key={comment.id} className={comment.author_id?'is-reply':undefined}>
    <Avatar item={comment} who={who} size={48}/>
    <div><p><strong>{who}</strong>{comment.author_id&&<span className="postcard-reply-tag">{t('回信','Reply')}</span>}<time dateTime={comment.created_at}>{formatDay(comment.created_at,locale)}</time></p>
     {comment.message&&<p className="postcard-comment-text">{comment.author_id?<LinkedText text={comment.message}/>:comment.message}</p>}
     {comment.image_path&&<a className="postcard-comment-photo" href={`/api/mailbox/comments/${comment.id}/image`} target="_blank" rel="noopener noreferrer"><Image unoptimized src={`/api/mailbox/comments/${comment.id}/image`} alt={comment.message.slice(0,120)||t('评论里的照片','A photo in a comment')} width={480} height={360} loading="lazy" decoding="async"/></a>}
    </div>
    {sender.owner&&<button type="button" className="text-link" disabled={busy} onClick={()=>hide(comment)}>{t('取下','Hide')}</button>}
   </li>;})}</ol>}
   <form className="postcard-comment-form" onSubmit={send}>
    <Honeypot/>
    <NameField sender={sender} id={`comment-name-${letter.id}`}/>
    <label className="sr-only" htmlFor={`comment-${letter.id}`}>{t('评论','Comment')}</label>
    <textarea id={`comment-${letter.id}`} rows={2} maxLength={1000} placeholder={t('说点什么…','Say something…')} value={text} onChange={event=>setText(event.target.value)} onKeyDown={sendOnShortcut} disabled={sending}/>
    {preview&&<div className="letter-preview"><Image unoptimized src={preview} alt={t('待发送的照片','Photo to send')} width={480} height={360}/><button type="button" className="window-x" aria-label={t('移除照片','Remove photo')} onClick={()=>{setImage(null);setPreview('');}}>×</button></div>}
    <div><button type="button" className="outline-button" onClick={()=>file.current?.click()} disabled={sending} aria-label={t('附一张照片','Attach a photo')}>📷</button><button className="solid-button" disabled={sending||(!text.trim()&&!image)||(!sender.owner&&!sender.name.trim())}>{sending?t('正在发送…','Sending…'):t('发送','Send')}</button></div>
    <input className="sr-only" ref={file} type="file" accept=".jpg,.jpeg,.png,.webp" tabIndex={-1} aria-hidden="true" onChange={event=>{const chosen=event.target.files?.[0];event.target.value='';pick(chosen);}}/>
    {error&&<p className="auth-error" role="alert">{error}</p>}
   </form>
  </>}
 </div>;
}

type WallView='all'|'photos'|'replied'|'warm';
const warmth=(letter:Letter)=>Object.values(letter.reactions??{}).reduce<number>((sum,n)=>sum+(n??0),0)+(letter.comments?.length??0)*2;

export function Mailbox({initial,questions=[],loadError='',custom=[],day=0}:{initial:Letter[];questions?:Letter[];loadError?:string;custom?:CustomPrompt[];day?:number}){
 const locale=useLocale(),t=translator(locale);const userId=useSignedInUser();const owner=userId!==null;const [letters,setLetters]=useState(initial),[profile,setProfile]=useState<MemberProfile|null>(null),[guest,setGuest]=useState(''),[message,setMessage]=useState(''),[image,setImage]=useState<File|null>(null),[preview,setPreview]=useState(''),[error,setError]=useState(loadError),[notice,setNotice]=useState(''),[operation,setOperation]=useState<'publish'|'withdraw'|'load'|null>(null),[page,setPage]=useState(0),[more,setMore]=useState(initial.length===20);const file=useRef<HTMLInputElement>(null),writing=useRef<HTMLTextAreaElement>(null);const busy=operation!==null;
 const [prompt,setPrompt]=useState(''),[theme,setTheme]=useState<PromptTheme>('all'),[seed,setSeed]=useState(initial.length*7919+1),[picked,setPicked]=useState<string|null>(null),[sent,setSent]=useState<string|null>(null),[filter,setFilter]=useState<string|null>(null);
 const restored=useRef(false);
 const [tab,setTab]=useState<'cards'|'ask'>('cards'),[view,setView]=useState<WallView>('all'),[search,setSearch]=useState(''),[doodling,setDoodling]=useState(false),[copied,setCopied]=useState<string|null>(null);
 /* #ask opens the questions; #postcard-… opens the wall at that card (the link a card's 🔗 copies). */
 useEffect(()=>{const hash=decodeURIComponent(location.hash.slice(1));if(hash==='ask'||hash.startsWith('ask-'))queueMicrotask(()=>{setTab('ask');if(hash.startsWith('ask-'))setTimeout(()=>document.getElementById(hash)?.scrollIntoView({behavior:'smooth',block:'center'}),300);});else if(hash.startsWith('postcard-')){const id=hash.slice(9);queueMicrotask(()=>setPicked(id));setTimeout(()=>document.getElementById(hash)?.scrollIntoView({behavior:'smooth',block:'center'}),300);}},[]);
 function switchTab(next:'cards'|'ask'){setTab(next);history.replaceState(null,'',next==='ask'?'#ask':location.pathname+location.search);}
 async function share(id:string){const url=`${location.origin}${location.pathname}#postcard-${id}`;try{await navigator.clipboard.writeText(url);setCopied(id);setTimeout(()=>setCopied(current=>current===id?null:current),1800);}catch{history.replaceState(null,'',`#postcard-${id}`);}}
 const bank=buildBank(custom),all=flatten(bank),today=dailyPrompt(day,bank);
 const draft=prompt?`${PROMPT_MARK}${prompt}\n${message}`:message;
 useEffect(()=>{try{const saved=localStorage.getItem(NAME_KEY);if(saved)queueMicrotask(()=>setGuest(saved));const draft=JSON.parse(localStorage.getItem(DRAFT_KEY)??'null') as {prompt?:string;message?:string}|null;if(draft&&(draft.message||draft.prompt))queueMicrotask(()=>{setPrompt(draft.prompt??'');setMessage(draft.message??'');});}catch{/* private mode */}queueMicrotask(()=>{restored.current=true;});},[]);
 /* An unsent postcard survives a closed tab: it is kept on this device until it is sent or cleared. */
 useEffect(()=>{if(!restored.current)return;try{if(message.trim()||prompt)localStorage.setItem(DRAFT_KEY,JSON.stringify({prompt,message}));else localStorage.removeItem(DRAFT_KEY);}catch{/* private mode */}},[prompt,message]);
 const sender:Sender={owner,name:guest,setName:value=>{setGuest(value);try{localStorage.setItem(NAME_KEY,value);}catch{/* private mode */}}};
 useEffect(()=>{if(!userId)return;let active=true;studioFetch<{profile:MemberProfile}>('/api/account/profile').then(data=>{if(active)setProfile(data.profile);}).catch(()=>{});return()=>{active=false;};},[userId]);useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 async function send(event:FormEvent<HTMLFormElement>){event.preventDefault();if(busy)return;setOperation('publish');setError('');setNotice('');try{const form=new FormData(event.currentTarget);form.set('message',draft);if(!owner)form.set('name',guest.trim());if(image)form.set('file',image);const data=await studioFetch<{letter:Letter}>('/api/mailbox',{method:'POST',body:form});setLetters(current=>[data.letter,...current]);setSent(data.letter.id);setFilter(null);setMessage('');setPrompt('');setImage(null);setPreview('');const others=letters.filter(item=>item.id!==data.letter.id),gift=anyOf(others);if(gift){setPicked(gift.id);setNotice(t('明信片已寄出。作为回礼，这张是别人留给你的 ↓','Postcard sent. In return, here is one someone left for you ↓'));setTimeout(()=>document.getElementById(`postcard-${gift.id}`)?.scrollIntoView({behavior:'smooth',block:'center'}),900);}else setNotice(t('明信片已寄出，贴上墙了。','Postcard sent and on the wall.'));}catch(error){setError((error as Error).message);}finally{setOperation(null);}}
 async function withdraw(id:string){if(busy)return;setOperation('withdraw');setNotice('');setError('');try{await studioFetch(`/api/mailbox/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:'hidden'})});setLetters(current=>current.filter(item=>item.id!==id));setNotice(t('明信片已取下。','Postcard taken down.'));}catch(error){setError((error as Error).message);}finally{setOperation(null);}}
 async function load(){if(busy)return;setOperation('load');setNotice('');setError('');try{const data=await studioFetch<{letters:Letter[]}>(`/api/mailbox?page=${page+1}`);setPage(value=>value+1);setMore(data.letters.length===20);setLetters(current=>[...current,...data.letters.filter(item=>!current.some(existing=>existing.id===item.id))]);}catch(error){setError((error as Error).message);}finally{setOperation(null);}}
 async function pick(chosen:File|undefined){if(!chosen)return;setError('');setNotice('');try{const ready=await preparePhoto(chosen);setImage(ready);setPreview(URL.createObjectURL(ready));}catch(error){setError((error as Error).message);}}
 /** "Me too": take the question off someone's card and start an answer to it. */
 function answerToo(asked:string){const pair=all.find(([zh,en])=>zh===asked||en===asked);setPrompt(pair?t(...pair):asked);document.querySelector('.postcard-compose')?.scrollIntoView({behavior:'smooth',block:'start'});setTimeout(()=>writing.current?.focus({preventScroll:true}),400);}
 const query=search.trim().toLowerCase();
 const shown=(filter?letters.filter(item=>{const {prompt:asked}=splitPrompt(item.message);return asked&&promptKey(asked,all)===filter;}):letters)
  .filter(item=>view==='photos'?Boolean(item.image_path):view==='replied'?(item.comments??[]).some(comment=>comment.author_id):true)
  .filter(item=>!query||`${item.message} ${authorName(item,'')}`.toLowerCase().includes(query));
 if(view==='warm')shown.sort((a,b)=>warmth(b)-warmth(a));
 const narrowed=view!=='all'||Boolean(query);
 function drawRandom(){if(!shown.length)return;const pool=shown.length>1?shown.filter(item=>item.id!==picked):shown;const choice=pool[Math.floor(Math.random()*pool.length)];setPicked(choice.id);document.getElementById(`postcard-${choice.id}`)?.scrollIntoView({behavior:'smooth',block:'center'});}
 const name=owner?profile?.display_name||t('旅人','Traveller'):guest.trim()||t('路过的你','You');

 return <section className="mailbox-content postcard-corner">
  <div className="mailbox-tabs" role="tablist" aria-label={t('信箱','Mailbox')}>
   <button type="button" role="tab" id="tab-cards" aria-selected={tab==='cards'} aria-controls="panel-cards" onClick={()=>switchTab('cards')}><span aria-hidden="true">💌</span>{t('明信片墙','Postcards')}<small>{letters.length}{more?'+':''}</small></button>
   <button type="button" role="tab" id="tab-ask" aria-selected={tab==='ask'} aria-controls="panel-ask" onClick={()=>switchTab('ask')}><span aria-hidden="true">❓</span>{t('向我提问','Ask me')}<small>{questions.length}{questions.length===20?'+':''}</small></button>
  </div>
  <div role="tabpanel" id="panel-ask" aria-labelledby="tab-ask" hidden={tab!=='ask'}><AskMe initial={questions} owner={owner} name={guest} setName={sender.setName}/></div>
  <div role="tabpanel" id="panel-cards" aria-labelledby="tab-cards" hidden={tab!=='cards'} className="mailbox-cards-panel">
  <form className="postcard-compose" onSubmit={send}>
   <Honeypot/>
   <div className="postcard-themes" role="group" aria-label={t('问题的类别','Kinds of question')}><span>{t('不知道写什么？挑一个小问题：','Need an idea? Pick a little question:')}</span>{PROMPT_THEMES.map(item=><button type="button" key={item.id} aria-pressed={theme===item.id} onClick={()=>{setTheme(item.id);setSeed(value=>value+1);}}>{t(item.zh,item.en)}</button>)}</div>
   <div className="postcard-prompts">{today&&(()=>{const text=t(...today);return <button type="button" className="is-today" aria-pressed={prompt===text} onClick={()=>setPrompt(current=>current===text?'':text)}><b>{t('今日','Today')}</b>{text}</button>;})()}{pickPrompts(theme,seed,3,bank).filter(pair=>pair[0]!==today?.[0]).map(pair=>{const text=t(...pair);return <button type="button" key={pair[0]} aria-pressed={prompt===text} onClick={()=>setPrompt(current=>current===text?'':text)}>{text}</button>;})}<button type="button" className="postcard-reroll" onClick={()=>setSeed(value=>value+1)} aria-label={t('换一组问题','Other questions')}>🎲</button></div>
   <div className="postcard-paper">
    <div className="postcard-write">
     {prompt&&<p className="postcard-prompt-tag">{PROMPT_MARK}{prompt}<button type="button" onClick={()=>setPrompt('')} aria-label={t('不回答这个问题','Drop this question')}>×</button></p>}
     <label className="sr-only" htmlFor="letter-message">{t('留言','Message')}</label>
     <textarea ref={writing} id="letter-message" onKeyDown={sendOnShortcut} maxLength={2000-(prompt?prompt.length+3:0)} rows={6} placeholder={prompt?t('写下回答…','Your answer…'):t('写点什么，或者贴一张照片…','Write something, or add a photo…')} value={message} onChange={event=>{setMessage(event.target.value);setNotice('');}} disabled={busy}/>
     {doodling&&<DoodlePad onCancel={()=>setDoodling(false)} onDone={drawn=>{setDoodling(false);pick(drawn);}}/>}
     {preview&&<div className="letter-preview"><Image unoptimized src={preview} alt={t('待寄出的照片','Photo to send')} width={800} height={600}/><button type="button" className="window-x" aria-label={t('移除待上传照片','Remove photo')} disabled={busy} onClick={()=>{setImage(null);setPreview('');setNotice('');}}>×</button></div>}
    </div>
    <div className="postcard-address">
     <span className="postcard-stamp is-planet" aria-hidden="true"><PlanetStamp seed={hash(userId??(guest||"guest"))} size={40}/></span>
     <p aria-hidden="true"><small>To</small>{t('路过的人','Whoever passes by')}</p>
     {owner?<p aria-hidden="true"><small>From</small>{name}</p>:<p><label htmlFor="letter-name"><small>From</small></label><input id="letter-name" className="postcard-from" maxLength={40} required placeholder={t('你的昵称','Your nickname')} value={guest} onChange={event=>sender.setName(event.target.value)} autoComplete="nickname" disabled={busy}/></p>}
    </div>
   </div>
   <div className="letter-compose-actions postcard-actions"><button type="button" className="outline-button" disabled={busy} onClick={()=>file.current?.click()}>📷 {image?t('换一张照片','Change photo'):t('贴一张照片','Add a photo')}</button><button type="button" className="outline-button" disabled={busy||doodling} onClick={()=>setDoodling(true)}>✏️ {t('画一张','Draw one')}</button>{owner&&<Link className="postcard-who" href="/account">{profile?.display_name?t('署名：','Signed: ')+profile.display_name:t('设置昵称与头像','Set a name and avatar')}</Link>}<span>{draft.length} / 2000</span><button className="solid-button" disabled={busy||(!message.trim()&&!image)||(!owner&&!guest.trim())}>{operation==='publish'?t('正在投递…','Posting…'):t('寄出 ✉','Send it ✉')}</button></div>
   <input className="sr-only" ref={file} type="file" accept=".jpg,.jpeg,.png,.webp" tabIndex={-1} aria-hidden="true" onChange={event=>{const chosen=event.target.files?.[0];event.target.value='';pick(chosen);}}/>
   <p className="compose-disclosure">{t('写下的内容、昵称和照片会公开展示。','Everything you post, your nickname and photos are shown publicly.')}</p>
  </form>

  <FutureLetter locale={locale}/>

  {error&&<p className="auth-error" role="alert">{error}</p>}{notice&&<p role="status" className="letter-notice">{notice}</p>}

  {letters.length>0&&<div className="postcard-toolbar">{filter?<p className="postcard-filter"><span>{PROMPT_MARK}{t(...(all.find(pair=>pair[0]===filter)??[filter,filter]))}</span><strong>{shown.length}</strong> {t('个回答',shown.length===1?'answer':'answers')}<button type="button" className="text-link" onClick={()=>answerToo(filter)}>{t('我也答','Answer it too')}</button><button type="button" className="window-x" aria-label={t('看全部明信片','Show every postcard')} onClick={()=>setFilter(null)}>×</button></p>:<p><strong>{letters.length}{more?'+':''}</strong> {t('张明信片贴在墙上',letters.length===1&&!more?'postcard on the wall':'postcards on the wall')}</p>}<button type="button" className="outline-button" onClick={drawRandom}>🎲 {t('随手抽一张','Pull a random one')}</button></div>}
  {letters.length>2&&<div className="wall-tools"><div className="wall-views" role="group" aria-label={t('怎么看这面墙','How to show the wall')}>{([['all',t('全部','All')],['photos',t('有照片的','With photos')],['replied',t('有回信的','With my reply')],['warm',t('最多回应','Most loved')]] as const).map(([id,label])=><button key={id} type="button" aria-pressed={view===id} onClick={()=>setView(id)}>{label}</button>)}</div><label className="wall-search"><span className="sr-only">{t('搜索明信片','Search postcards')}</span><input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder={t('搜一搜：字句或昵称','Search words or names')}/></label></div>}
  {narrowed&&<p className="wall-result">{t(`找到 ${shown.length} 张`,`${shown.length} found`)}</p>}
  {!filter&&!narrowed&&<LetterSky letters={letters} picked={picked} locale={locale} hash={hash} onPick={id=>{setPicked(id);document.getElementById(`postcard-${id}`)?.scrollIntoView({behavior:"smooth",block:"center"});}}/>}
  <div className="postcard-wall">{shown.map((letter,index)=>{const {hue,tilt}=look(letter.id),{prompt:asked,body}=splitPrompt(letter.message),who=authorName(letter,t('旅人','Traveller'));return <article id={`postcard-${letter.id}`} className={`postcard${picked===letter.id?' is-picked':''}${sent===letter.id?' is-new':''}${letter.image_path?' has-photo':''}`} key={letter.id} style={{'--hue':hue,'--tilt':`${tilt}deg`,'--i':Math.min(index,12)} as CSSProperties}>
   {letter.image_path&&<a className="postcard-photo" href={`/api/mailbox/${letter.id}/image`} target="_blank" rel="noopener noreferrer"><Image unoptimized src={`/api/mailbox/${letter.id}/image`} alt={body.slice(0,160)||t('明信片上的照片','A photo on a postcard')} width={1200} height={900} loading={index<3?'eager':'lazy'} decoding="async"/></a>}
   <span className="postcard-stamp is-planet" aria-hidden="true"><PlanetStamp seed={hash(letter.id)} size={36}/></span>
   <span className="postcard-postmark" aria-hidden="true">{postmark(letter.created_at)}</span>
   {asked&&<p className="postcard-asked"><button type="button" onClick={()=>{setFilter(promptKey(asked,all));setPicked(null);}} title={t('看看大家怎么答','See how others answered')}>{PROMPT_MARK}{asked}</button><button type="button" className="postcard-also" onClick={()=>answerToo(asked)}>{t('我也答','Me too')}</button></p>}
   {/* Guests' links stay plain text, so the wall cannot be used to spread links. */}
   {body&&<p className="postcard-body">{letter.author_id?<LinkedText text={body}/>:body}</p>}
   <footer><Avatar item={letter} who={who} size={56}/><div><strong>— {who}</strong><time dateTime={letter.created_at}>{formatDay(letter.created_at,locale)}</time><Journey iso={letter.created_at} locale={locale}/></div><button type="button" className="postcard-share" onClick={()=>share(letter.id)} aria-label={t('复制这张明信片的链接','Copy a link to this postcard')} title={t('复制链接','Copy link')}>{copied===letter.id?t('已复制','Copied'):'🔗'}</button>{owner&&<button disabled={busy} onClick={()=>withdraw(letter.id)} className="text-link">{t('取下','Take down')}</button>}</footer>
   <Reactions letter={letter}/>
   <Comments letter={letter} sender={sender} busy={busy} onHide={()=>setNotice(t('评论已取下。','Comment hidden.'))}/>
  </article>;})}</div>
  {!letters.length&&!error&&<div className="mailbox-empty"><p>{t('墙上还空着，第一张明信片留给你。','The wall is still empty. The first postcard is yours.')}</p></div>}
  {more&&<button className="outline-button" disabled={busy} onClick={load}>{t('再看几张','Show a few more')}</button>}
  </div>
 </section>;
}
