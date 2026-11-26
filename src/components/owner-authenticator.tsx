"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";

export function OwnerAuthenticator({ pairedFactorId }: { pairedFactorId: string | null }) {
  // Sign-in is always shown in English.
  const t = (_zh: string, en: string) => en;
  const [pairing, setPairing] = useState<{ id: string; qrCode: string; secret: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [signInAgain, setSignInAgain] = useState(false);
  const activeFactor = pairing?.id ?? pairedFactorId;

  async function submit(body: { action: "enroll" } | { action: "verify"; id: string; code: FormDataEntryValue | null }) {
    if (busy) return;
    setBusy(true);
    setError("");
    setSignInAgain(false);
    try {
      const response = await fetch("/api/account/authenticator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (response.ok) {
        if (body.action === "enroll") setPairing(result);
        else {
          setPairing(null);
          setDone(true);
        }
      } else if (result.error === "credentials") {
        setError(t("动态码不正确或已过期。请使用手机上显示的当前码。", "The code is wrong or expired. Enter the current code from your app."));
      } else if (result.error === "pairing-expired" || result.error === "already-paired") {
        setPairing(null);
        setError(t("配对状态已变化。请刷新此页再继续。", "Pairing has changed. Reload this page to continue."));
      } else if (response.status === 429) {
        setError(t("尝试次数过多，请稍后再试。", "Too many attempts. Please try again later."));
      } else if (result.error === "sign-in-again" || response.status === 401) {
        setSignInAgain(true);
        setError(t("请重新登录后再继续设置。", "Sign in again to continue setup."));
      } else if (result.error === "password-setup") {
        setPairing(null);
        setError(t("验证器已配对。请检查 Supabase 的 Email provider 和密码设置，再刷新此页继续。", "The app is paired. Check the Supabase email provider and password settings, then reload this page to continue."));
      } else if (result.error === "migration") {
        setError(t("请先执行 Supabase 动态码登录迁移，再继续配对。", "Apply the Supabase authenticator migration before pairing."));
      } else {
        setError(t("暂时无法完成设置，请稍后再试。", "Setup is unavailable right now. Please try again later."));
      }
    } catch {
      setError(t("无法连接登录服务，请稍后再试。", "Can’t reach the sign-in service. Please try again later."));
    } finally {
      setBusy(false);
    }
  }

  function verify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (activeFactor) void submit({ action: "verify", id: activeFactor, code: new FormData(event.currentTarget).get("code") });
  }

  return <div className="auth-panel authenticator-panel">
    {done ? <p role="status">{t("动态码登录已设置。下次可在登录页输入博主邮箱和 Google Authenticator 上的 6 位码。", "Authenticator sign-in is ready. Next time, enter your author email and the 6-digit code from Google Authenticator.")}</p> : <>
      {!activeFactor && <button className="solid-button" type="button" disabled={busy} onClick={() => submit({ action: "enroll" })}>
        {busy ? t("正在生成…", "Generating…") : t("生成配对二维码", "Generate pairing QR code")}
      </button>}
      {pairing && <>
        <p>{t("打开 Google Authenticator，点击「＋」并扫描二维码。", "Open Google Authenticator, tap + and scan the QR code.")}</p>
        <Image src={pairing.qrCode} unoptimized width={200} height={200} alt={t("验证器配对二维码", "Authenticator pairing QR code")} />
        <details><summary>{t("手动输入设置密钥", "Enter the setup key manually")}</summary><code>{pairing.secret}</code><p>{t("在应用里选「基于时间」。", "Choose Time based in the app.")}</p></details>
      </>}
      {activeFactor && <form className="totp-form" onSubmit={verify}>
        <label htmlFor="pairing-code">{t("输入验证器上的 6 位动态码以完成设置", "Enter the 6-digit authenticator code to finish setup")}</label>
        <div className="totp-row">
          <input id="pairing-code" name="code" className="totp-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required disabled={busy} />
          <button className="solid-button" disabled={busy}>{busy ? t("验证中…", "Checking…") : t("确认设置", "Confirm setup")}</button>
        </div>
      </form>}
    </>}
    {error && <p className="auth-error" role="alert">{error}</p>}
    {signInAgain && <Link className="text-link" href="/sign-in?next=%2Faccount%2Fauthenticator">{t("前往登录 ↗", "Go to sign-in ↗")}</Link>}
    <Link className="text-link" href="/account">{t("回到我的空间", "Back to your account")}</Link>
  </div>;
}
