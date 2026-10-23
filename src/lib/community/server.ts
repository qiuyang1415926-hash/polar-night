import type {User,SupabaseClient} from '@supabase/supabase-js';
import {createClient} from '@/lib/supabase/server';
import {AccessError} from '@/lib/cms/admin';
import type {Letter,MemberProfile} from './types';
export function communityError(error:{code?:string;message?:string}|null):never{if(error?.code==='P0001')throw new AccessError(429,'寄信有些频繁，请稍等一分钟再试。');if(error?.code==='42501')throw new AccessError(403,'当前账号不能修改这项内容。');throw new AccessError(503,'信箱暂时无法连接，请稍后重试。');}
export function defaultMember(user:User):MemberProfile{const raw=user.user_metadata?.user_name||user.user_metadata?.name;return {user_id:user.id,display_name:typeof raw==='string'&&raw.trim()?raw.trim().slice(0,50):'旅人',avatar_path:null};}
export async function readMember(client:SupabaseClient,user:User){const {data,error}=await client.from('site_member_profiles').select('user_id,display_name,avatar_path').eq('user_id',user.id).maybeSingle();if(error)communityError(error);return data as MemberProfile|null??defaultMember(user);}
export async function ensureMember(client:SupabaseClient,user:User){const entry=defaultMember(user);const {error}=await client.from('site_member_profiles').upsert(entry,{onConflict:'user_id',ignoreDuplicates:true});if(error)communityError(error);}
export async function readLetters(page=0,admin=false):Promise<Letter[]>{const client=await createClient();if(!client)return [];let query=client.from('site_letters').select('id,author_id,message,image_path,status,created_at,profile:site_member_profiles(user_id,display_name,avatar_path)').order('created_at',{ascending:false}).order('id',{ascending:false}).range(page*20,page*20+19);if(!admin)query=query.eq('status','visible');const {data,error}=await query;if(error)communityError(error);return data as unknown as Letter[];}
