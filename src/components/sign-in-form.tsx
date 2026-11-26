"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { rememberPasskeyDevice, usePasskeyDevice } from "@/lib/auth/passkey-device";

export function SignInForm({ callbackFailed, ownerOnly, totpEnabled, next }: {
  callbackFailed: boolean;
  ownerOnly: boolean;
  totpEnabled: boolean;
  next: string;
}) {
  // Sign-in is always shown in English.
  const t = (_zh: string, en: string) => en;
  const configured = Boolean(getSupabaseConfig());
  const [busy, setBusy] = useState<"passkey" | "totp" | null>(null);
  const device = usePasskeyDevice();
  const passkey = configured && device.supported;
  // On a device that signed in with a fingerprint before, keep the code form folded away.
  const [codeChoice, setCodeOpen] = useState<boolean | null>(null);
  const codeOpen = codeChoice ?? !(passkey && device.usedHere);
  const [error, setError] = useState(ownerOnly
    ? t("这里只允许博主账号登录。", "Only the author’s account can sign in here.")
    : callbackFailed ? t("登录未完成，请重新尝试。", "Sign-in didn’t finish. Please try again.") : "");
  const unavailable = t("登录暂时不可用，请稍后再试。", "Sign-in is unavailable right now. Please try again later.");

  async function fingerprint() {
    const client = createClient();
    if (!client || busy) return;
    setBusy("passkey");
    setError("");
    try {
      const { error } = await client.auth.signInWithPasskey();
      if (error) {
        const code = "code" in error ? String(error.code) : "";
        const cause = (error as { cause?: { name?: string } }).cause?.name ?? "";
        // Closing the system prompt (or no passkey on this device) is not an error worth showing.
        if (!/ABORT|CANCEL|NotAllowed/i.test(`${code} ${cause} ${error.name} ${error.message}`)) {
          setError(/passkey_disabled/.test(code)
            ? t("指纹登录还没有开启。", "Fingerprint sign-in isn’t switched on yet.")
            : /webauthn_credential_not_found/.test(code)
              ? t("这台设备还没有登记指纹，请先用动态码登录。", "This device has no passkey yet. Sign in with a code first.")
              : unavailable);
        }
        setCodeOpen(true);
        setBusy(null);
        return;
      }
      const admin = await client.rpc("is_site_admin");
      if (admin.error || admin.data !== true) {
        await client.auth.signOut({ scope: "local" });
        setError(t("这把指纹还没有被确认为博主设备。请用动态码登录，在「我的空间」里确认。", "This passkey isn’t confirmed yet. Sign in with a code and confirm it in your account."));
        setCodeOpen(true);
        setBusy(null);
        return;
      }
      rememberPasskeyDevice();
      window.location.assign(next);
    } catch {
      setError(unavailable);
      setBusy(null);
    }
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
        setError(t("尝试次数过多，请稍后再试。", "Too many attempts. Please try again later."));
      } else if (response.status === 401) {
        setError(t("邮箱或动态码不正确，请用新的动态码重试。", "The email or code is incorrect. Try again with a fresh code."));
      } else {
        setError(t("动态码登录暂不可用。", "Code sign-in is unavailable right now."));
      }
    } catch {
      setError(unavailable);
    }
    setBusy(null);
  }

  const codeForm = <form className="totp-form" onSubmit={authenticator}>
    <label htmlFor="owner-email">{t("邮箱", "Email")}</label>
    <input id="owner-email" name="email" type="email" autoComplete="username" required maxLength={254} disabled={busy !== null} />
    <label htmlFor="owner-code">{t("动态码", "Code")}</label>
    <div className="totp-row">
      <input id="owner-code" name="code" className="totp-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required disabled={busy !== null} />
      <button className="solid-button" disabled={busy !== null}>{busy === "totp" ? t("验证中…", "Checking…") : t("登录", "Sign in")}</button>
    </div>
  </form>;

  return <div className="auth-panel">
    {!configured && <p className="auth-notice" role="status">{t("登录暂未开放。", "Sign-in isn’t open yet.")}</p>}
    {passkey && <button type="button" className="passkey-button" disabled={busy !== null} onClick={fingerprint}>
      <FingerprintIcon />
      <span>{busy === "passkey" ? t("请按指纹…", "Touch the sensor…") : t("指纹登录", "Sign in with fingerprint")}</span>
    </button>}
    {configured && totpEnabled && (passkey && !codeOpen
      ? <button type="button" className="auth-switch text-link" onClick={() => setCodeOpen(true)}>{t("用动态码登录", "Use a code instead")}</button>
      : <>
        {passkey && <div className="auth-divider" aria-hidden="true"><span>{t("或", "or")}</span></div>}
        {codeForm}
      </>)}
    {error && <p className="auth-error" role="alert">{error}</p>}
    <Link className="text-link auth-home" href="/">{t("返回首页", "Back home")}</Link>
  </div>;
}

function FingerprintIcon() {
  return <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6.3 18.4A9.5 9.5 0 0 1 4.5 12a7.5 7.5 0 0 1 13.9-3.9" />
    <path d="M19.4 11.2c.1.8.1 1.6.1 2.3" />
    <path d="M8.6 20.3A12 12 0 0 1 7.5 15v-3a4.5 4.5 0 0 1 9 0v1" />
    <path d="M12 12v3a9 9 0 0 0 1.9 5.6" />
    <path d="M16.5 16.5a13 13 0 0 1-.4 3" />
    <path d="M3.4 8.5A10 10 0 0 1 6 5.2" />
    <path d="M9 3.5a10 10 0 0 1 8.7 1.6" />
  </svg>;
}
