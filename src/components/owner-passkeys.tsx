"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { rememberPasskeyDevice, usePasskeyDevice } from "@/lib/auth/passkey-device";

type Passkey = { id: string; friendly_name?: string; created_at: string; last_used_at?: string };

function deviceName() {
  const agent = navigator.userAgent;
  const system = /iPhone/.test(agent) ? "iPhone" : /iPad/.test(agent) ? "iPad" : /Android/.test(agent) ? "Android" : /Mac/.test(agent) ? "Mac" : /Windows/.test(agent) ? "Windows" : "Device";
  const browser = /Edg\//.test(agent) ? "Edge" : /Chrome\//.test(agent) ? "Chrome" : /Firefox\//.test(agent) ? "Firefox" : /Safari\//.test(agent) ? "Safari" : "";
  return [system, browser].filter(Boolean).join(" · ");
}

const day = (value?: string) => value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";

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
      if (list.error) setMessage("Fingerprint sign-in isn’t on yet: enable Passkeys in Supabase and run the latest migration.");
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
        if (!/ABORT|NotAllowed|cancel/i.test(text)) setMessage(/PREVIOUSLY_REGISTERED|credential_exists/.test(text) ? "This device is already set up." : "Couldn’t set it up. Please try again.");
        return;
      }
      const id = registered.data.id;
      await client.auth.passkey.update({ passkeyId: id, friendlyName: deviceName() });
      const link = await client.rpc("link_site_author_passkey", { target_passkey: id });
      if (link.error || link.data !== true) {
        // An unconfirmed passkey would switch fingerprint sign-in off, so don't leave it behind.
        await client.auth.passkey.delete({ passkeyId: id });
        setMessage("Sign out, sign in with your code, then add this device.");
        return;
      }
      rememberPasskeyDevice();
      setMessage("Done. Next time, just touch the sensor on this device.");
    } catch {
      setMessage("Couldn’t set it up. Please try again.");
    } finally {
      setBusy(false);
      load();
    }
  }

  async function remove(key: Passkey) {
    const client = createClient();
    if (!client || busy || !window.confirm(`Remove “${key.friendly_name || "this passkey"}”?`)) return;
    setBusy(true);
    const result = await client.auth.passkey.delete({ passkeyId: key.id });
    setMessage(result.error ? "Couldn’t remove it. Please try again." : "");
    setBusy(false);
    load();
  }

  if (!supported) return null;
  return <div className="passkey-panel">
    {keys && keys.length > 0 && <ul>
      {keys.map(key => <li key={key.id}>
        <span>{key.friendly_name || "Device"} <small>{linked.includes(key.id) ? (key.last_used_at ? `last used ${day(key.last_used_at)}` : `added ${day(key.created_at)}`) : "unconfirmed · pauses fingerprint sign-in"}</small></span>
        <button type="button" disabled={busy} onClick={() => remove(key)}>Remove</button>
      </li>)}
    </ul>}
    <button type="button" className="text-link" disabled={busy} onClick={add}>{busy ? "Touch the sensor…" : "Use fingerprint on this device"}</button>
    {message && <p className="quiet-note" role="status">{message}</p>}
  </div>;
}
