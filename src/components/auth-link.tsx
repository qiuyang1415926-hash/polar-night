"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function AuthLink() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const client = createClient();
    if (!client) return;
    let active = true;
    void client.auth.getUser().then(({ data }) => { if (active) setSignedIn(Boolean(data.user)); }).catch(() => {});
    const { data } = client.auth.onAuthStateChange((_event, session) => { if (active) setSignedIn(Boolean(session?.user)); });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);
  return <Link className="signin" href={signedIn ? "/account" : "/sign-in"}>{signedIn ? "我的空间" : "Sign in"}</Link>;
}
