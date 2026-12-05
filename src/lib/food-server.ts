import {after} from 'next/server';
import {revalidateTag,unstable_cache} from 'next/cache';
import type {SupabaseClient} from '@supabase/supabase-js';
import {AccessError} from '@/lib/cms/admin';
import {publicClient} from '@/lib/cms/public-client';
import {communityImage} from '@/lib/community/upload';
import {isFoodKind,photoKey,type FoodInput,type FoodSpot} from '@/lib/food';

/** Turns a database refusal into a message a visitor can act on. */
export function foodError(error:{code?:string;message?:string}|null):never{
 const code=error?.code;
 if(code==='42P01'||code==='PGRST205'||code==='PGRST202'||code==='42883')throw new AccessError(503,'美食星球还没准备好：请先在 Supabase SQL Editor 执行 supabase/migrations/20261205_food_planet.sql。');
 if(code==='P0001')throw new AccessError(429,'加得有些频繁，请过一会儿再试。');
 if(code==='22023'||code==='23514'||code==='22P02'||code==='23502'||code==='22007'||code==='22008')throw new AccessError(400,'内容不完整或照片无效，请检查后重试。');
 if(code==='42501')throw new AccessError(403,'当前账号不能修改这项内容。');
 throw new AccessError(503,'美食星球暂时无法连接，请稍后重试。');
}

export const FOOD_FIELDS='id,author_id,guest_name,name,dish,note,address,place,latitude,longitude,kind,route,stop,visited_on,images,thumb,status,created_at,profile:site_member_profiles(display_name)';
export type FoodRow={id:string;author_id:string|null;guest_name:string|null;name:string;dish:string;note:string;address:string;place:string;latitude:number;longitude:number;kind:string;route:string;stop:number|null;visited_on:string|null;images:string[]|null;thumb:string|null;status:'visible'|'hidden';created_at:string;profile:{display_name:string}|{display_name:string}[]|null};
/** A row as the page sees it: storage paths become short version keys. */
export function toSpot(row:FoodRow,marks=0):FoodSpot{
 const profile=Array.isArray(row.profile)?row.profile[0]:row.profile;
 return {id:row.id,name:row.name,dish:row.dish,note:row.note,address:row.address,place:row.place,latitude:Number(row.latitude),longitude:Number(row.longitude),kind:isFoodKind(row.kind)?row.kind:'other',route:row.route,stop:row.stop,visitedOn:row.visited_on,photos:(row.images??[]).map(photoKey),thumb:row.thumb?photoKey(row.thumb):null,owner:row.author_id!==null,by:row.guest_name??profile?.display_name??'yang',status:row.status,createdAt:row.created_at,marks};
}
/** Every spot (the blogger also sees hidden ones), oldest first, with how many people want to eat there. */
export async function readFood(client:SupabaseClient|null,admin=false):Promise<FoodSpot[]>{
 if(!client)return [];
 let query=client.from('site_food_spots').select(FOOD_FIELDS).order('created_at',{ascending:true}).limit(2000);
 if(!admin)query=query.eq('status','visible');
 const [{data,error},counts]=await Promise.all([query,client.rpc('food_mark_counts')]);
 if(error)foodError(error);
 const marks=new Map<string,number>();
 if(!counts.error&&Array.isArray(counts.data))for(const row of counts.data as {spot_id:string;total:number}[])marks.set(row.spot_id,row.total);
 return (data as unknown as FoodRow[]).map(row=>toSpot(row,marks.get(row.id)??0));
}
/** The spots every visitor sees, cached; any change refreshes them (refreshFood). */
export const FOOD_TAG='food';
export const readPublicFood=unstable_cache(async()=>readFood(publicClient()),['food-spots'],{tags:[FOOD_TAG],revalidate:600});
export function refreshFood(when:'now'|'soon'='now'){revalidateTag(FOOD_TAG,when==='now'?{expire:0}:'max');}
/** Wraps a route handler so a successful change refreshes the cached spots. */
export function changingFood<Args extends unknown[]>(handler:(...args:Args)=>Promise<Response>,when:'now'|'soon'='now'){return async(...args:Args)=>{const response=await handler(...args);if(response.ok)refreshFood(when);return response;};}

/**
 * Uploads a spot's photos, then the small cover if there is one, side by side under guest/food. If any
 * fails, the ones already sent are removed. Returns the photos' paths and the cover's.
 */
export async function uploadFoodPhotos(client:SupabaseClient,photos:File[],thumb:File|null=null){
 const files=thumb&&photos.length?[...photos,thumb]:photos;
 const results=await Promise.allSettled(files.map(file=>communityImage(client,'guest',file,'food')));
 const sent=results.flatMap(result=>result.status==='fulfilled'?[result.value]:[]);
 const failed=results.find((result):result is PromiseRejectedResult=>result.status==='rejected');
 if(failed){await removeFoodPhotos(client,sent);throw failed.reason;}
 return {paths:sent.slice(0,photos.length),cover:sent[photos.length]??null};
}
/** Removes photos no spot uses any more (the storage rules refuse to remove one still in use). */
export async function removeFoodPhotos(client:SupabaseClient,paths:string[]){if(paths.length)await client.storage.from('site-community').remove(paths);}
/** After a visitor's post, sweep up photos left unattached for over an hour (e.g. a tab closed mid-post). */
export function sweepOrphans(client:SupabaseClient){after(async()=>{const orphans=await client.rpc('guest_orphan_images');if(!orphans.error&&Array.isArray(orphans.data)&&orphans.data.length)await client.storage.from('site-community').remove(orphans.data as string[]);});}

/** The form's fields: `spot` is JSON; photos come as files named `photo`, the small cover as `thumb`. */
export function readSpotForm(form:FormData){
 let raw:unknown;try{raw=JSON.parse(String(form.get('spot')??''));}catch{throw new AccessError(400,'提交内容格式不正确。');}
 const photos=form.getAll('photo').filter((item):item is File=>item instanceof File&&item.size>0);
 const thumb=form.get('thumb');
 return {raw,photos,thumb:thumb instanceof File&&thumb.size>0?thumb:null};
}
/** The row to store for the blogger's spot. */
export const ownerRow=(input:FoodInput)=>({name:input.name,dish:input.dish,note:input.note,address:input.address,place:input.place,latitude:input.latitude,longitude:input.longitude,kind:input.kind,route:input.route,stop:input.stop,visited_on:input.visitedOn});
/** Vercel refuses bodies over 4.5 MB; photos are shrunk in the browser well below that. */
export const BODY_LIMIT=4.4*1024*1024;
