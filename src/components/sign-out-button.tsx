"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  async function signOut() {
    const client = createClient();
    if (!client || busy) return;
    setBusy(true); setError("");
    try {
      const result = await client.auth.signOut({ scope: "local" });
      if (result.error) throw result.error;
      router.replace("/"); router.refresh();
    } catch { setError("退出未完成，请稍后再试。"); setBusy(false); }
  }
  return <><button className="solid-button" disabled={busy} onClick={signOut}>{busy ? "正在退出…" : "退出当前设备"}</button>{error && <p className="auth-error" role="alert">{error}</p>}</>;
}
