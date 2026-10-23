"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { enabledProviders, getSupabaseConfig } from "@/lib/supabase/config";

export function SignInForm({ callbackFailed,next="/account" }: { callbackFailed: boolean;next?:string }) {
  const ready = Boolean(getSupabaseConfig());
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(callbackFailed ? "登录链接已失效或授权未完成，请重新尝试。" : "");
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const client = createClient();
    if (!client || busy) return;
    setBusy(true); setError(""); setNotice("");
    try {
      if (!sent) {
        const { error } = await client.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } });
        if (error) { setError(error.status === 429 ? "请求有些频繁，请稍后再试。" : "验证码未能发送，请检查邮箱或稍后再试。"); return; }
        setSent(true); setNotice("验证码已发送。请查看收件箱或垃圾邮件文件夹。");
      } else {
        const { error } = await client.auth.verifyOtp({ email: email.trim(), token: token.trim(), type: "email" });
        if (error) { setError("验证码不正确或已过期，请重新输入或重新获取。"); return; }
        router.replace(next); router.refresh();
      }
    } catch { setError("暂时无法连接登录服务，请检查网络后重试。"); }
    finally { setBusy(false); }
  }

  async function oauth(provider: "google" | "github") {
    const client = createClient();
    if (!client || busy || !enabledProviders[provider]) return;
    setBusy(true); setError("");
    try {
      const { error } = await client.auth.signInWithOAuth({ provider, options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
      if (error) { setError("该登录方式暂时不可用，请使用邮箱或稍后再试。"); setBusy(false); }
    } catch { setError("无法连接登录服务，请稍后再试。"); setBusy(false); }
  }

  return <div className="auth-panel">
    {!ready && <p className="auth-notice" role="status">登录暂未开放。首页和信箱可以公开浏览；其余内容需要登录。</p>}
    <form onSubmit={submit} className="auth-form">
      <label htmlFor="email">邮箱地址</label>
      <input id="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} value={email} disabled={!ready || busy || sent} onChange={e => setEmail(e.target.value)} />
      {sent && <><label htmlFor="email-code">邮箱验证码</label><input id="email-code" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6,10}" minLength={6} maxLength={10} required value={token} onChange={e => setToken(e.target.value.replace(/\D/g, ""))} disabled={busy} /></>}
      <button className="solid-button" disabled={!ready || busy}>{busy ? "请稍候…" : sent ? "验证并登录 ↗" : "发送邮箱验证码 ↗"}</button>
      {sent && <button className="auth-secondary" type="button" disabled={busy} onClick={() => { setSent(false); setToken(""); setNotice(""); setError(""); }}>更换邮箱 / 重新获取验证码</button>}
    </form>
    {error && <p className="auth-error" role="alert">{error}</p>}{notice && <p className="auth-notice" role="status">{notice}</p>}
    <div className="auth-divider"><span>或使用其他账号</span></div>
    <div className="oauth-buttons">{(["google", "github"] as const).filter(provider=>enabledProviders[provider]).map(provider => <button key={provider} type="button" disabled={!ready || !enabledProviders[provider] || busy} onClick={() => oauth(provider)}>{provider === "google" ? "Google" : "GitHub"}<span>{ready && enabledProviders[provider] ? "继续 ↗" : "暂未开放"}</span></button>)}</div>
    <p className="auth-caption">首次邮箱验证会创建账号，无需设置密码。登录本身不会上传你的法语学习记录。</p>
    <Link className="text-link" href="/">返回首页</Link>
  </div>;
}
