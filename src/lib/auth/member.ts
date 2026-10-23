import {cache} from "react";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {AccessError} from "@/lib/cms/admin";
export const memberSession=cache(async()=>{const client=await createClient();if(!client)return null;try{const {data,error}=await client.auth.getUser();return !error&&data.user?{client,user:data.user}:null;}catch{return null;}});
export async function requireMemberApi(){const session=await memberSession();if(!session)throw new AccessError(401,"请登录后继续。");return session;}
export async function requireMemberPage(path:string){const session=await memberSession();if(!session)redirect(`/sign-in?next=${encodeURIComponent(path)}`);return session;}
