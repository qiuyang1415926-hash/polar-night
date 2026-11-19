import { createClient } from "@supabase/supabase-js";
import { getSupabaseConfig } from "@/lib/supabase/config";
/** An anonymous client: published content only (RLS), no visitor cookies, safe to cache. */
export function publicClient() {
  const config = getSupabaseConfig();
  return config ? createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>fetch(input,{...init,cache:"no-store"})}}) : null;
}
