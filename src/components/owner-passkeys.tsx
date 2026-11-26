"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { rememberPasskeyDevice, usePasskeyDevice } from "@/lib/auth/passkey-device";

type Passkey = { id: string; friendly_name?: string; created_at: string; last_used_at?: string };

function deviceName() {
  const agent = navigator.userAgent;
  const system = /iPhone/.test(agent) ? "iPhone" : /iPad/.test(agent) ? "iPad" : /Android/.test(agent) ? "Android" : /Mac/.test(agent) ? "Mac" : /Windows/.test(agent) ? "Windows" : "设备";
  const browser = /Edg\//.test(agent) ? "Edge" : /Chrome\//.test(agent) ? "Chrome" : /Firefox\//.test(agent) ? "Firefox" : /Safari\//.test(agent) ? "Safari" : "";
  return [system, browser].filter(Boolean).join(" · ");
}

const day = (value?: string) => value ? new Date(value).toLocaleDateString("zh-CN", { month: "long", day: "numeric" }) : "";

/** Fingerprint / Face ID sign-in on the author's usual devices (Supabase passkeys). */
export function OwnerPasskeys() {
  const { supported } = usePasskeyDevice();
  const [keys, setKeys] = useState<Passkey[] | null>(null);
  const [linked, setLinked] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  // Bumped after every change, to read the list again.
  const [version, setVersion] = useState(0);
  const load = () => setVersion(value => value + 1);

  useEffect(() => {
    const client = createClient();
    if (!client) return;
    let active = true;
    Promise.all([client.auth.passkey.list(), client.rpc("site_author_linked_passkeys")]).then(([list, ids]) => {
      if (!active) return;
      setKeys(list.error ? [] : list.data ?? []);
      setLinked(ids.error || !Array.isArray(ids.data) ? [] : ids.data as string[]);
      if (list.error) setMessage("指纹登录尚未开启：请在 Supabase 打开 Passkeys，并执行最新的数据库迁移。");
    }).catch(() => { if (active) setKeys([]); });
    return () => { active = false; };
  }, [version]);

  async function add() {
    const client = createClient();
    if (!client || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const registered = await client.auth.registerPasskey();
      if (registered.error || !registered.data) {
        const failure = registered.error as { code?: string; message?: string; cause?: { name?: string } } | null;
        const text = `${failure?.code ?? ""} ${failure?.cause?.name ?? ""} ${failure?.message ?? ""}`;
        if (!/ABORT|NotAllowed|cancel/i.test(text)) setMessage(/PREVIOUSLY_REGISTERED|credential_exists/.test(text) ? "这台设备已经登记过了。" : "暂时无法登记，请稍后再试。");
        return;
      }
      const id = registered.data.id;
      await client.auth.passkey.update({ passkeyId: id, friendlyName: deviceName() });
      const link = await client.rpc("link_site_author_passkey", { target_passkey: id });
      if (link.error || link.data !== true) {
        // An unconfirmed passkey would switch fingerprint sign-in off, so don't leave it behind.
        await client.auth.passkey.delete({ passkeyId: id });
        setMessage("请先退出，用动态码登录后再登记这台设备。");
        return;
      }
      rememberPasskeyDevice();
      setMessage("已开启。下次在这台设备上按指纹即可登录。");
    } catch {
      setMessage("暂时无法登记，请稍后再试。");
    } finally {
      setBusy(false);
      load();
    }
  }

  async function remove(key: Passkey) {
    const client = createClient();
    if (!client || busy || !window.confirm(`移除「${key.friendly_name || "这把钥匙"}」？`)) return;
    setBusy(true);
    const result = await client.auth.passkey.delete({ passkeyId: key.id });
    setMessage(result.error ? "移除失败，请稍后再试。" : "");
    setBusy(false);
    load();
  }

  if (!supported) return null;
  return <div className="passkey-panel">
    {keys && keys.length > 0 && <ul>
      {keys.map(key => <li key={key.id}>
        <span>{key.friendly_name || "设备"} <small>{linked.includes(key.id) ? (key.last_used_at ? `上次 ${day(key.last_used_at)}` : `添加于 ${day(key.created_at)}`) : "未确认 · 会暂停指纹登录"}</small></span>
        <button type="button" disabled={busy} onClick={() => remove(key)}>移除</button>
      </li>)}
    </ul>}
    <button type="button" className="text-link" disabled={busy} onClick={add}>{busy ? "请按指纹…" : "在这台设备开启指纹登录"}</button>
    {message && <p className="quiet-note" role="status">{message}</p>}
  </div>;
}
