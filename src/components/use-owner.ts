"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** Whether the signed-in visitor is the site owner. UI only: every write is verified on the server. */
export function useOwner() {
  const [owner, setOwner] = useState(false);
  useEffect(() => {
    const client = createClient();
    if (!client) return;
    let active = true, revision = 0;
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      const current = ++revision;
      if (!session) { if (active) setOwner(false); return; }
      // Run outside the auth callback to avoid the SDK's auth lock.
      setTimeout(() => { if (active) void client.rpc("is_site_admin").then(result => { if (active && current === revision) setOwner(!result.error && result.data === true); }); }, 0);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);
  return owner;
}

/**
 * The signed-in account's id, or null. Only the owner can sign in, so on public pages this is how a page
 * that is the same for everyone (and cached) learns, in the browser, that the owner is looking at it.
 */
export function useSignedInUser() {
  const [id, setId] = useState<string | null>(null);
  useEffect(() => {
    const client = createClient();
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((_event, session) => setId(session?.user.id ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  return id;
}
