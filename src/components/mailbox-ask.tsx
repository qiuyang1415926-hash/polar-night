"use client";
import {useEffect,useState,type FormEvent,type KeyboardEvent} from "react";
import type {Letter,LetterComment} from "@/lib/community/types";
import {QUESTION_MARK} from "@/lib/community/types";
import {deviceId,readReacted,rememberReacted} from "@/lib/community/device";
import {studioFetch} from "./admin/api";
import {LinkedText} from "./linked-text";
import {useLocale} from "./locale-provider";
import {formatDay,translator} from "@/lib/i18n";

/**
 * Ask me: visitors leave a question, the blogger answers under it. A question is a letter whose message
 * starts with ❓; the blogger's comments under it are the answer, so nothing new is stored. Others can say
 * "I'd like to know too" (one mark per browser), which tells the blogger which questions to answer first.
 */
const ALSO="spark"; // the reaction kind that, on a question, means "me too"
const sendOnShortcut=(event:KeyboardEvent<HTMLTextAreaElement>)=>{if(event.key==="Enter"&&(event.metaKey||event.ctrlKey)){event.preventDefault();event.currentTarget.form?.requestSubmit();}};
const body=(letter:Letter)=>letter.message.slice(QUESTION_MARK.length).trim();
const answers=(letter:Letter)=>(letter.comments??[]).filter(comment=>comment.author_id);

function Also({letter}:{letter:Letter}){
 const t=translator(useLocale());
 const [count,setCount]=useState(letter.reactions?.[ALSO]??0),[mine,setMine]=useState(false),[busy,setBusy]=useState(false);
 useEffect(()=>{if(readReacted().includes(`${letter.id}:${ALSO}`))queueMicrotask(()=>setMine(true));},[letter.id]);
 async function toggle(){if(busy)return;setBusy(true);const was=mine,before=count;setMine(!was);setCount(Math.max(0,before+(was?-1:1)));
  try{const data=await studioFetch<{active:boolean;total:number}>(`/api/mailbox/${letter.id}/reactions`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:ALSO,device:deviceId()})});setMine(data.active);setCount(data.total);rememberReacted(`${letter.id}:${ALSO}`,data.active);}
  catch{setMine(was);setCount(before);}finally{setBusy(false);}}
 return <button type="button" className="ask-also" aria-pressed={mine} disabled={busy} onClick={toggle}>✋ {t("我也想知道","Me too")}{count>0&&<small>{count}</small>}</button>;
}

function Question({letter,owner,onHide,onAnswer}:{letter:Letter;owner:boolean;onHide:(id:string)=>void;onAnswer:(id:string,comment:LetterComment)=>void}){
 const locale=useLocale(),t=translator(locale);
 const [text,setText]=useState(""),[sending,setSending]=useState(false),[error,setError]=useState(""),[writing,setWriting]=useState(false);
 const replies=answers(letter),who=letter.guest_name||letter.profile?.display_name||t("旅人","Traveller");
 async function answer(event:FormEvent<HTMLFormElement>){event.preventDefault();if(sending||!text.trim())return;setSending(true);setError("");
  try{const form=new FormData();form.set("message",text.trim());const data=await studioFetch<{comment:LetterComment}>(`/api/mailbox/${letter.id}/comments`,{method:"POST",body:form});onAnswer(letter.id,data.comment);setText("");setWriting(false);}
  catch(failure){setError((failure as Error).message);}finally{setSending(false);}}
 async function hide(){if(!window.confirm(t("取下这个问题？","Take this question down?")))return;try{await studioFetch(`/api/mailbox/${letter.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status:"hidden"})});onHide(letter.id);}catch(failure){setError((failure as Error).message);}}
 return <article id={`ask-${letter.id}`} className={`ask-card${replies.length?" is-answered":""}`}>
  <div className="ask-q"><span className="ask-mark" aria-hidden="true">Q</span><div><p className="ask-text">{body(letter)}</p><p className="ask-meta">{who} · <time dateTime={letter.created_at}>{formatDay(letter.created_at,locale)}</time></p></div></div>
  {replies.map(reply=><div key={reply.id} className="ask-a"><span className="ask-mark" aria-hidden="true">A</span><div><p className="ask-text"><LinkedText text={reply.message}/></p><p className="ask-meta"><time dateTime={reply.created_at}>{formatDay(reply.created_at,locale)}</time></p></div></div>)}
  {!replies.length&&<p className="ask-waiting">{t("还在想怎么回答…","Still thinking about this one…")}</p>}
  <div className="ask-tools"><Also letter={letter}/>
   {owner&&<><button type="button" className="text-link" onClick={()=>setWriting(value=>!value)}>{replies.length?t("补充回答","Add to the answer"):t("回答","Answer")}</button><button type="button" className="text-link" onClick={hide}>{t("取下","Hide")}</button></>}
  </div>
  {owner&&writing&&<form className="ask-answer" onSubmit={answer}>
   <label className="sr-only" htmlFor={`answer-${letter.id}`}>{t("回答","Answer")}</label>
   <textarea id={`answer-${letter.id}`} rows={3} maxLength={1000} autoFocus value={text} onChange={event=>setText(event.target.value)} onKeyDown={sendOnShortcut} placeholder={t("写下你的回答…","Your answer…")}/>
   <button className="solid-button" disabled={sending||!text.trim()}>{sending?t("正在发送…","Sending…"):t("发布回答","Post the answer")}</button>
  </form>}
  {error&&<p className="auth-error" role="alert">{error}</p>}
 </article>;
}

type Show="all"|"answered"|"waiting";
export function AskMe({initial,owner,name,setName}:{initial:Letter[];owner:boolean;name:string;setName:(value:string)=>void}){
 const locale=useLocale(),t=translator(locale);
 const [questions,setQuestions]=useState(initial),[text,setText]=useState(""),[anonymous,setAnonymous]=useState(false),[sending,setSending]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState(""),[show,setShow]=useState<Show>("all"),[page,setPage]=useState(0),[more,setMore]=useState(initial.length===20),[loading,setLoading]=useState(false);
 const answered=questions.filter(item=>answers(item).length).length;
 // The answered ones first (newest answer first), then the ones still waiting, most wanted first.
 const ordered=[...questions].sort((a,b)=>{const ra=answers(a).at(-1)?.created_at??"",rb=answers(b).at(-1)?.created_at??"";if(!!ra!==!!rb)return ra?-1:1;if(ra)return rb.localeCompare(ra);return (b.reactions?.[ALSO]??0)-(a.reactions?.[ALSO]??0)||b.created_at.localeCompare(a.created_at);});
 const shown=ordered.filter(item=>show==="all"||(show==="answered")===(answers(item).length>0));
 async function ask(event:FormEvent<HTMLFormElement>){event.preventDefault();if(sending)return;setSending(true);setError("");setNotice("");
  try{const form=new FormData(event.currentTarget);form.set("message",`${QUESTION_MARK}${text.trim()}`);if(!owner)form.set("name",anonymous?t("匿名","Anonymous"):name.trim());
   const data=await studioFetch<{letter:Letter}>("/api/mailbox",{method:"POST",body:form});setQuestions(current=>[{...data.letter,comments:[]},...current]);setText("");setShow("all");
   setNotice(t("问题收到了。回答之后会出现在这里，可以过几天再来看看。","Got your question. The answer will appear here, so check back in a few days."));}
  catch(failure){setError((failure as Error).message);}finally{setSending(false);}}
 async function load(){if(loading)return;setLoading(true);try{const data=await studioFetch<{letters:Letter[]}>(`/api/mailbox?kind=questions&page=${page+1}`);setPage(value=>value+1);setMore(data.letters.length===20);setQuestions(current=>[...current,...data.letters.filter(item=>!current.some(existing=>existing.id===item.id))]);}catch(failure){setError((failure as Error).message);}finally{setLoading(false);}}
 return <section className="ask-me" aria-labelledby="ask-title">
  <h2 id="ask-title" className="sr-only">{t("向我提问","Ask me")}</h2>
  {!owner&&<form className="ask-compose" onSubmit={ask}>
   <input className="sr-only" tabIndex={-1} aria-hidden="true" autoComplete="off" name="website" defaultValue=""/>
   <label htmlFor="ask-text" className="ask-compose-title">{t("想问我什么？学习、做过的东西、生活，都可以。","What would you like to ask? Study, things I've made, life — anything.")}</label>
   <textarea id="ask-text" rows={3} maxLength={500} value={text} onChange={event=>setText(event.target.value)} onKeyDown={sendOnShortcut} placeholder={t("比如：你是怎么开始做这个网站的？","For example: how did you start building this site?")}/>
   <div className="ask-compose-row">
    {!anonymous&&<label className="postcard-name" htmlFor="ask-name"><span>{t("署名","Name")}</span><input id="ask-name" maxLength={40} required placeholder={t("你的昵称","Your nickname")} value={name} onChange={event=>setName(event.target.value)} autoComplete="nickname"/></label>}
    <label className="ask-anonymous"><input type="checkbox" checked={anonymous} onChange={event=>setAnonymous(event.target.checked)}/>{t("匿名提问","Ask anonymously")}</label>
    <span className="ask-count">{text.length} / 500</span>
    <button className="solid-button" disabled={sending||!text.trim()||(!anonymous&&!name.trim())}>{sending?t("正在送出…","Sending…"):t("提问","Ask")}</button>
   </div>
   <p className="compose-disclosure">{t("问题会公开显示在这里，回答也是。","Questions are shown here publicly, and so are the answers.")}</p>
  </form>}
  {owner&&<p className="ask-owner-note">{t(`${questions.length-answered} 个问题在等你回答。`,`${questions.length-answered} question${questions.length-answered===1?"":"s"} waiting for you.`)}</p>}
  {error&&<p className="auth-error" role="alert">{error}</p>}{notice&&<p role="status" className="letter-notice">{notice}</p>}
  {questions.length>0&&<div className="ask-filter" role="group" aria-label={t("显示哪些问题","Which questions")}>
   {([["all",t("全部","All"),questions.length],["answered",t("已回答","Answered"),answered],["waiting",t("等待回答","Waiting"),questions.length-answered]] as const).map(([id,label,count])=><button key={id} type="button" aria-pressed={show===id} onClick={()=>setShow(id)}>{label}<small>{count}</small></button>)}
  </div>}
  <div className="ask-list">{shown.map(letter=><Question key={letter.id} letter={letter} owner={owner} onHide={id=>setQuestions(current=>current.filter(item=>item.id!==id))} onAnswer={(id,comment)=>setQuestions(current=>current.map(item=>item.id===id?{...item,comments:[...(item.comments??[]),comment]}:item))}/>)}</div>
  {!questions.length&&<div className="mailbox-empty"><p>{t("还没有人提问。第一个问题留给你。","No questions yet. The first one is yours.")}</p></div>}
  {more&&<button className="outline-button" disabled={loading} onClick={load}>{t("更多问题","More questions")}</button>}
 </section>;
}
