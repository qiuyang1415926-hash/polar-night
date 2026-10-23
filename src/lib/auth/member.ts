import {cache} from "react";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {requireAdmin} from "@/lib/cms/admin";
// Legacy callers are now restricted to the blogger, including existing sessions.
export const memberSession=cache(async()=>{const client=await createClient();if(!client)return null;try{const {data,error}=await client.auth.getUser();if(error||!data.user)return null;const admin=await client.rpc("is_site_admin");return !admin.error&&admin.data===true?{client,user:data.user}:null;}catch{return null;}});
export async function requireMemberApi(){return requireAdmin();}
export async function requireMemberPage(path:string){const session=await memberSession();if(!session)redirect(`/sign-in?next=${encodeURIComponent(path)}`);return session;}
