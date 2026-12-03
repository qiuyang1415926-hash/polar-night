import {createHmac} from 'node:crypto';
import {after} from 'next/server';
import type {User,SupabaseClient} from '@supabase/supabase-js';
import {createClient} from '@/lib/supabase/server';
import {AccessError} from '@/lib/cms/admin';
import type {Letter,MemberProfile} from './types';
import {communityImage} from './upload';
import {publicClient} from '@/lib/cms/public-client';
import {revalidateTag,unstable_cache} from 'next/cache';
import {QUESTION_MARK} from './types';
import type {CustomPrompt} from '@/lib/mailbox-prompts';
export function communityError(error:{code?:string;message?:string}|null):never{if(error?.code==='42P01'||error?.code==='PGRST205')throw new AccessError(503,'数据库还没有这张表：请先在 Supabase SQL Editor 执行最新的迁移脚本。');if(error?.code==='P0001')throw new AccessError(429,'发得有些频繁，请稍等一分钟再试。');if(error?.code==='22023')throw new AccessError(400,'内容不完整或照片无效，请检查后重试。');if(error?.code==='42501')throw new AccessError(403,'当前账号不能修改这项内容。');throw new AccessError(503,'信箱暂时无法连接，请稍后重试。');}
export function defaultMember(user:User):MemberProfile{const raw=user.user_metadata?.user_name||user.user_metadata?.name;return {user_id:user.id,display_name:typeof raw==='string'&&raw.trim()?raw.trim().slice(0,50):'旅人',avatar_path:null};}
export async function readMember(client:SupabaseClient,user:User){const {data,error}=await client.from('site_member_profiles').select('user_id,display_name,avatar_path').eq('user_id',user.id).maybeSingle();if(error)communityError(error);return data as MemberProfile|null??defaultMember(user);}
export async function ensureMember(client:SupabaseClient,user:User){const entry=defaultMember(user);const {error}=await client.from('site_member_profiles').upsert(entry,{onConflict:'user_id',ignoreDuplicates:true});if(error)communityError(error);}
const PROFILE='profile:site_member_profiles(user_id,display_name,avatar_path)';
export const LETTER_FIELDS=`id,author_id,guest_name,message,image_path,status,created_at,${PROFILE}`;
export const COMMENT_FIELDS=`id,letter_id,author_id,guest_name,message,image_path,status,created_at,${PROFILE}`;
/** Postcards for the wall, or questions for "Ask me" (a letter whose message starts with the question mark). */
export type MailKind='cards'|'questions';
export async function readLetters(page=0,admin=false,kind:MailKind|'all'='cards',given?:SupabaseClient|null):Promise<Letter[]>{const client=given===undefined?await createClient():given;if(!client)return [];let query=client.from('site_letters').select(`${LETTER_FIELDS},comments:site_letter_comments(${COMMENT_FIELDS})`).order('created_at',{ascending:false}).order('id',{ascending:false}).order('created_at',{referencedTable:'comments',ascending:true}).range(page*20,page*20+19);if(!admin)query=query.eq('status','visible').eq('comments.status','visible');if(kind==='questions')query=query.like('message',`${QUESTION_MARK}%`);else if(kind==='cards')query=query.not('message','like',`${QUESTION_MARK}%`);const {data,error}=await query;if(error)communityError(error);const letters=data as unknown as Letter[];
 // Reactions come separately, so the wall still loads before their table exists.
 if(letters.length){const marks=await client.from('site_letter_reactions').select('letter_id,kind').in('letter_id',letters.map(item=>item.id)).limit(20000);if(!marks.error)for(const mark of marks.data as {letter_id:string;kind:string}[]){const letter=letters.find(item=>item.id===mark.letter_id);if(letter){letter.reactions??={};letter.reactions[mark.kind]=(letter.reactions[mark.kind]??0)+1;}}}
 return letters;}
/**
 * The first page of the wall and of the questions, as every visitor sees them: cached, so the mailbox opens
 * from the edge instead of asking the database on each visit. Every post, comment, reaction or removal
 * refreshes it (refreshMailbox).
 */
export const MAILBOX_TAG='mailbox';
export const readPublicMail=unstable_cache(async(kind:MailKind)=>readLetters(0,false,kind,publicClient()),['mailbox-first-page'],{tags:[MAILBOX_TAG],revalidate:600});
export const readPublicPrompts=unstable_cache(async()=>readPrompts(false),['mailbox-prompts'],{tags:[MAILBOX_TAG],revalidate:3600});
/** After a change: "now" for posts and removals (the writer reloads and expects to see it), "soon" for reactions. */
export function refreshMailbox(when:'now'|'soon'='now'){revalidateTag(MAILBOX_TAG,when==='now'?{expire:0}:'max');}
/** Wraps a route handler so a successful change refreshes the cached mailbox. */
export function changingMailbox<Args extends unknown[]>(handler:(...args:Args)=>Promise<Response>,when:'now'|'soon'='now'){return async(...args:Args)=>{const response=await handler(...args);if(response.ok)refreshMailbox(when);return response;};}
/** The blogger's own questions (and hidden built-ins); none at all if the table is not there yet. */
export async function readPrompts(admin=false):Promise<CustomPrompt[]>{const client=admin?await createClient():publicClient();if(!client)return [];const {data,error}=await client.from('site_mailbox_prompts').select('id,theme,zh,en,status,created_at').order('created_at',{ascending:true}).limit(2000);if(error){if(admin)communityError(error);return [];}return data as CustomPrompt[];}
/** A keyed hash of the random id a visitor's browser keeps: one reaction per device, without storing the id itself. */
export function reactorKey(device:string){const secret=process.env.SITE_OWNER_AUTH_PASSWORD||process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||'mailbox';return createHmac('sha256',secret).update(`reactor:${device}`).digest('hex');}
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
