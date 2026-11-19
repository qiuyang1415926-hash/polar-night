"use client";
import Link from "next/link";
import {useState} from "react";
import {createClient} from "@/lib/supabase/client";
import {enabledProviders,getSupabaseConfig} from "@/lib/supabase/config";
import {useT} from "./locale-provider";

export function SignInForm({callbackFailed,ownerOnly=false,next="/account"}:{callbackFailed:boolean;ownerOnly?:boolean;next?:string}){
 const t=useT();
 const ready=Boolean(getSupabaseConfig())&&enabledProviders.github;
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState(ownerOnly?t("这里只允许博主账号登录，访客可直接浏览网站。","Only the author’s account can sign in here. Visitors can browse everything without an account."):callbackFailed?t("授权未完成，请重新尝试。","Authorisation didn’t finish. Please try again."):"");
 async function login(){const client=createClient();if(!client||!ready||busy)return;setBusy(true);setError("");try{
  const {error}=await client.auth.signInWithOAuth({provider:"github",options:{redirectTo:`${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`}});
  if(error){setError(t("博主登录暂时不可用，请稍后再试。","Sign-in is unavailable right now. Please try again later."));setBusy(false);}
 }catch{setError(t("无法连接登录服务，请检查网络后重试。","Can’t reach the sign-in service. Check your connection and try again."));setBusy(false);}}
 return <div className="auth-panel">
  {!ready&&<p className="auth-notice" role="status">{t("博主登录暂未配置，网站内容仍可直接浏览。","Sign-in isn’t configured yet. The site is still open to browse.")}</p>}
  <div className="oauth-buttons"><button type="button" disabled={!ready||busy} onClick={login}>GitHub<span>{busy?t("正在前往授权…","Heading to authorise…"):t("博主登录 ↗","Sign in ↗")}</span></button></div>
  {error&&<p className="auth-error" role="alert">{error}</p>}
  <p className="auth-caption">{t("仅限博主维护网站，无需注册即可浏览全部栏目。","For the author only. Every section is open to browse without an account.")}</p>
  <Link className="text-link" href="/">{t("返回首页","Back home")}</Link>
 </div>;
}
