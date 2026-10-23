"use client";
import Link from "next/link";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
import {enabledProviders,getSupabaseConfig} from "@/lib/supabase/config";

export function SignInForm({callbackFailed,ownerOnly=false,next="/account"}:{callbackFailed:boolean;ownerOnly?:boolean;next?:string}){
 const ready=Boolean(getSupabaseConfig())&&enabledProviders.github;
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState(ownerOnly?"这里只允许博主账号登录，访客可直接浏览网站。":callbackFailed?"授权未完成，请重新尝试。":"");
 async function login(){const client=createClient();if(!client||!ready||busy)return;setBusy(true);setError("");try{
  const {error}=await client.auth.signInWithOAuth({provider:"github",options:{redirectTo:`${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`}});
  if(error){setError("博主登录暂时不可用，请稍后再试。");setBusy(false);}
 }catch{setError("无法连接登录服务，请检查网络后重试。");setBusy(false);}}
 return <div className="auth-panel">
  {!ready&&<p className="auth-notice" role="status">博主登录暂未配置，网站内容仍可直接浏览。</p>}
  <div className="oauth-buttons"><button type="button" disabled={!ready||busy} onClick={login}>GitHub<span>{busy?"正在前往授权…":"博主登录 ↗"}</span></button></div>
  {error&&<p className="auth-error" role="alert">{error}</p>}
  <p className="auth-caption">仅限博主维护网站，无需注册即可浏览全部栏目。</p>
  <Link className="text-link" href="/">返回首页</Link>
 </div>;
}
