import {createHmac} from 'node:crypto';
import {after} from 'next/server';
import type {User,SupabaseClient} from '@supabase/supabase-js';
import {createClient} from '@/lib/supabase/server';
import {AccessError} from '@/lib/cms/admin';
import type {Letter,MemberProfile} from './types';
import {communityImage} from './upload';
export function communityError(error:{code?:string;message?:string}|null):never{if(error?.code==='P0001')throw new AccessError(429,'发得有些频繁，请稍等一分钟再试。');if(error?.code==='22023')throw new AccessError(400,'内容不完整或照片无效，请检查后重试。');if(error?.code==='42501')throw new AccessError(403,'当前账号不能修改这项内容。');throw new AccessError(503,'信箱暂时无法连接，请稍后重试。');}
export function defaultMember(user:User):MemberProfile{const raw=user.user_metadata?.user_name||user.user_metadata?.name;return {user_id:user.id,display_name:typeof raw==='string'&&raw.trim()?raw.trim().slice(0,50):'旅人',avatar_path:null};}
export async function readMember(client:SupabaseClient,user:User){const {data,error}=await client.from('site_member_profiles').select('user_id,display_name,avatar_path').eq('user_id',user.id).maybeSingle();if(error)communityError(error);return data as MemberProfile|null??defaultMember(user);}
export async function ensureMember(client:SupabaseClient,user:User){const entry=defaultMember(user);const {error}=await client.from('site_member_profiles').upsert(entry,{onConflict:'user_id',ignoreDuplicates:true});if(error)communityError(error);}
const PROFILE='profile:site_member_profiles(user_id,display_name,avatar_path)';
export const LETTER_FIELDS=`id,author_id,guest_name,message,image_path,status,created_at,${PROFILE}`;
export const COMMENT_FIELDS=`id,letter_id,author_id,guest_name,message,image_path,status,created_at,${PROFILE}`;
export async function readLetters(page=0,admin=false):Promise<Letter[]>{const client=await createClient();if(!client)return [];let query=client.from('site_letters').select(`${LETTER_FIELDS},comments:site_letter_comments(${COMMENT_FIELDS})`).order('created_at',{ascending:false}).order('id',{ascending:false}).order('created_at',{referencedTable:'comments',ascending:true}).range(page*20,page*20+19);if(!admin)query=query.eq('status','visible').eq('comments.status','visible');const {data,error}=await query;if(error)communityError(error);return data as unknown as Letter[];}
/** A keyed hash of the sender's address: enough to rate-limit one sender, never stored or shown in the clear. */
export function guestKey(request:Request){const address=request.headers.get('x-real-ip')||request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()||'unknown';const secret=process.env.SITE_OWNER_AUTH_PASSWORD||process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||'mailbox';return createHmac('sha256',secret).update(`mailbox:${address}`).digest('hex');}
/**
 * Uploads a guest's photo only once the post would be accepted, removes it again if the post is still
 * refused, and afterwards sweeps any photo left unattached for over an hour (e.g. a closed tab mid-post).
 */
export async function postWithPhoto(client:SupabaseClient,{key,guest,file,folder,post}:{key:string;guest:boolean;file:File|null;folder:'letters'|'comments';post:(image:string|null)=>PromiseLike<{data:unknown;error:{code?:string;message?:string}|null}>}){
 if(guest){const allowed=await client.rpc('guest_post_allowed',{p_key:key});if(allowed.error)communityError(allowed.error);if(allowed.data!==true)communityError({code:'P0001'});}
 const image=file?await communityImage(client,'guest',file,folder):null;
 const result=await post(image);
 if(result.error){if(image)await client.storage.from('site-community').remove([image]);communityError(result.error);}
 if(image)after(async()=>{const orphans=await client.rpc('guest_orphan_images');if(!orphans.error&&Array.isArray(orphans.data)&&orphans.data.length)await client.storage.from('site-community').remove(orphans.data as string[]);});
 return result.data as string;
}
