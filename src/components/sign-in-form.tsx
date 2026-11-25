"use client";
import Link from "next/link";
import {useState,type FormEvent} from "react";
import {createClient} from "@/lib/supabase/client";
import {enabledProviders,getSupabaseConfig} from "@/lib/supabase/config";
import {useLocale,useT} from "./locale-provider";

/** Two doors for the author: GitHub, or a one-time code sent to the author's own email. */
export function SignInForm({callbackFailed,ownerOnly=false,next="/account"}:{callbackFailed:boolean;ownerOnly?:boolean;next?:string}){
 const t=useT(),locale=useLocale();
 const configured=Boolean(getSupabaseConfig()),ready=configured&&enabledProviders.github;
 const [busy,setBusy]=useState<"github"|"send"|"verify"|null>(null);
 const [email,setEmail]=useState(""),[code,setCode]=useState(""),[sent,setSent]=useState(false),[notice,setNotice]=useState("");
 const [error,setError]=useState(ownerOnly?t("这里只允许博主账号登录，访客可直接浏览网站。","Only the author’s account can sign in here. Visitors can browse everything without an account."):callbackFailed?t("授权未完成，请重新尝试。","Authorisation didn’t finish. Please try again."):"");
 const pick=(message:string)=>{const [zh,en]=message.split("|");return locale==="en"?en??zh:zh;};

 async function github(){const client=createClient();if(!client||!ready||busy)return;setBusy("github");setError("");try{
  const {error}=await client.auth.signInWithOAuth({provider:"github",options:{redirectTo:`${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`}});
  if(error){setError(t("博主登录暂时不可用，请稍后再试。","Sign-in is unavailable right now. Please try again later."));setBusy(null);}
 }catch{setError(t("无法连接登录服务，请检查网络后重试。","Can’t reach the sign-in service. Check your connection and try again."));setBusy(null);}}

 async function send(event?:FormEvent){event?.preventDefault();if(busy||!email.trim())return;setBusy("send");setError("");setNotice("");try{
  const response=await fetch("/api/auth/email-code",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,next})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw Error(pick(data.error??"验证码暂时发不出去。|The code couldn’t be sent."));
  setSent(true);setCode("");setNotice(t("验证码已发送，去邮箱看看吧（也可以直接点邮件里的链接）。","Code sent. Check your inbox — the link in the email works too."));
 }catch(error){setError((error as Error).message);}finally{setBusy(null);}}

 async function verify(event:FormEvent){event.preventDefault();const client=createClient();const token=code.replace(/\s/g,"");if(!client||busy||!/^\d{6,10}$/.test(token))return;setBusy("verify");setError("");try{
  const {error}=await client.auth.verifyOtp({email:email.trim().toLowerCase(),token,type:"email"});
  if(error)throw Error(t("验证码不对或已过期，请重新获取。","That code is wrong or has expired. Request a new one."));
  const admin=await client.rpc("is_site_admin");
  if(admin.error||admin.data!==true){await client.auth.signOut({scope:"local"});throw Error(t("这个账号没有博主权限。","This account isn’t the author’s."));}
  window.location.assign(next);
 }catch(error){setError((error as Error).message);setBusy(null);}}

 return <div className="auth-panel">
  {!configured&&<p className="auth-notice" role="status">{t("博主登录暂未配置，网站内容仍可直接浏览。","Sign-in isn’t configured yet. The site is still open to browse.")}</p>}
  <div className="oauth-buttons"><button type="button" disabled={!ready||busy!==null} onClick={github}>GitHub<span>{busy==="github"?t("正在前往授权…","Heading to authorise…"):t("博主登录 ↗","Sign in ↗")}</span></button></div>
  <div className="auth-divider" aria-hidden="true"><span>{t("或用邮箱验证码","or with an email code")}</span></div>
  {!sent?<form className="email-code-form" onSubmit={send}>
   <label htmlFor="owner-email">{t("博主邮箱","Author’s email")}</label>
   <div className="email-code-row"><input id="owner-email" type="email" inputMode="email" autoComplete="email" required maxLength={254} placeholder="name@gmail.com" value={email} onChange={event=>setEmail(event.target.value)} disabled={!configured||busy!==null}/><button className="solid-button" disabled={!configured||busy!==null||!email.trim()}>{busy==="send"?t("发送中…","Sending…"):t("发送验证码","Send code")}</button></div>
  </form>:<form className="email-code-form" onSubmit={verify}>
   <label htmlFor="owner-code">{t(`输入发到 ${email.trim()} 的验证码`,`Enter the code sent to ${email.trim()}`)}</label>
   <div className="email-code-row"><input id="owner-code" className="email-code-input" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]*" maxLength={12} placeholder="••••••" value={code} onChange={event=>setCode(event.target.value)} disabled={busy!==null} autoFocus/><button className="solid-button" disabled={busy!==null||!/^\d{6,10}$/.test(code.replace(/\s/g,""))}>{busy==="verify"?t("验证中…","Checking…"):t("登录","Sign in")}</button></div>
   <div className="email-code-links"><button type="button" className="text-link" disabled={busy!==null} onClick={()=>send()}>{t("重新发送","Send again")}</button><button type="button" className="text-link" disabled={busy!==null} onClick={()=>{setSent(false);setNotice("");setError("");}}>{t("换个邮箱","Use another email")}</button></div>
  </form>}
  {notice&&<p className="journey-notice" role="status">{notice}</p>}
  {error&&<p className="auth-error" role="alert">{error}</p>}
  <p className="auth-caption">{t("仅限博主维护网站，无需注册即可浏览全部栏目。","For the author only. Every section is open to browse without an account.")}</p>
  <Link className="text-link" href="/">{t("返回首页","Back home")}</Link>
 </div>;
}
