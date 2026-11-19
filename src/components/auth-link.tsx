"use client";
import { NavigationLink as Link } from "@/components/navigation-link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useT } from "@/components/locale-provider";

export function AuthLink() {
  const t = useT();
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    const client = createClient();
    if (!client) return;
    let active = true;
    // INITIAL_SESSION supplies the initial UI state; protected pages still
    // independently verify the user on the server.
    let revision=0;
    const { data } = client.auth.onAuthStateChange((_event, session) => {
      const current=++revision;
      if(!session){if(active)setSignedIn(false);return;}
      // Run outside the auth callback to avoid the SDK's auth lock.
      setTimeout(()=>{if(active)void client.rpc("is_site_admin").then(result=>{if(active&&current===revision)setSignedIn(!result.error&&result.data===true);});},0);
    });
    return () => { active = false; data.subscription.unsubscribe(); };
  }, []);
  return <Link className="signin" href={signedIn ? "/account" : "/sign-in"}>{signedIn ? t("博主管理", "Studio") : t("博主登录", "Sign in")}</Link>;
}
