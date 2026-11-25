"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { enabledProviders, getSupabaseConfig } from "@/lib/supabase/config";
import { useT } from "./locale-provider";

export function SignInForm({ callbackFailed, ownerOnly, totpEnabled, next }: {
  callbackFailed: boolean;
  ownerOnly: boolean;
  totpEnabled: boolean;
  next: string;
}) {
  const t = useT();
  const configured = Boolean(getSupabaseConfig());
  const githubEnabled = configured && enabledProviders.github;
  const [busy, setBusy] = useState<"github" | "totp" | null>(null);
  const [error, setError] = useState(ownerOnly
    ? t("这里只允许博主账号登录。", "Only the author’s account can sign in here.")
    : callbackFailed ? t("授权未完成，请重新尝试。", "Authorisation didn’t finish. Please try again.") : "");
  const unavailable = t("登录暂时不可用，请稍后再试。", "Sign-in is unavailable right now. Please try again later.");

  async function github() {
    const client = createClient();
    if (!client || !githubEnabled || busy) return;
    setBusy("github");
    setError("");
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: "github",
        options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
      });
      if (!error) return;
    } catch { /* Show the same error for network failures. */ }
    setError(unavailable);
    setBusy(null);
  }

  async function authenticator(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy("totp");
    setError("");
    try {
      const response = await fetch("/api/auth/owner-totp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: fields.get("email"), code: fields.get("code") }),
      });
      if (response.ok) {
        window.location.assign(next);
        return;
      }
      if (response.status === 429) {
        setError(t("尝试次数过多，请稍后再试，或使用 GitHub 登录。", "Too many attempts. Try again later or sign in with GitHub."));
      } else if (response.status === 401) {
        setError(t("邮箱或动态码不正确。请使用验证器上显示的新码重试。", "The email or code is incorrect. Try again with a fresh code from your app."));
      } else {
        setError(t("动态码登录暂不可用。你可以先用 GitHub 登录，再到账号页检查设置。", "Authenticator sign-in is unavailable. Sign in with GitHub to check the setup in your account."));
      }
    } catch {
      setError(unavailable);
    }
    setBusy(null);
  }

  return <div className="auth-panel">
    {!configured && <p className="auth-notice" role="status">{t("博主登录暂未配置，网站内容仍可直接浏览。", "Sign-in isn’t configured yet. The site is still open to browse.")}</p>}
    <div className="oauth-buttons">
      <button type="button" disabled={!githubEnabled || busy !== null} onClick={github}>
        GitHub<span>{busy === "github" ? t("正在前往授权…", "Opening GitHub…") : t("博主登录 ↗", "Sign in ↗")}</span>
      </button>
    </div>
    {configured && totpEnabled && <>
      <div className="auth-divider" aria-hidden="true"><span>{t("或用 Google Authenticator", "or use Google Authenticator")}</span></div>
      <form className="totp-form" onSubmit={authenticator}>
        <label htmlFor="owner-email">{t("博主邮箱", "Author’s email")}</label>
        <input id="owner-email" name="email" type="email" autoComplete="username" required maxLength={254} disabled={busy !== null} />
        <label htmlFor="owner-code">{t("验证器上的 6 位动态码", "6-digit authenticator code")}</label>
        <div className="totp-row">
          <input id="owner-code" name="code" className="totp-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required disabled={busy !== null} />
          <button className="solid-button" disabled={busy !== null}>{busy === "totp" ? t("验证中…", "Checking…") : t("登录", "Sign in")}</button>
        </div>
      </form>
    </>}
    {error && <p className="auth-error" role="alert">{error}</p>}
    <p className="auth-caption">{t("仅限博主维护网站，无需注册即可浏览全部栏目。", "For the author only. Every section is open to browse without an account.")}</p>
    <Link className="text-link" href="/">{t("返回首页", "Back home")}</Link>
  </div>;
}
