import type {NextRequest} from "next/server";
import {requireAdmin,AccessError} from "@/lib/cms/admin";
import {checkOrigin,json,fail} from "@/lib/cms/http";
import {revalidating} from "@/lib/cms/public-cache";

/**
 * The Board was retired. What it left behind — its pieces in site_posts and the files attached to them in
 * the site-resources bucket — is counted here, and removed for good when the owner asks (a file another
 * resource still uses is kept). Once nothing is left, the studio stops mentioning it.
 */
async function leftovers(client:Awaited<ReturnType<typeof requireAdmin>>["client"]){
 const {data,error}=await client.from("site_posts").select("id,body").eq("category","cms:board");
 if(error)throw new AccessError(503,"暂时无法读取旧展板，请稍后重试。");
 const paths=data.flatMap(row=>{try{const path=JSON.parse(String(row.body))?.data?.objectPath;return typeof path==="string"&&path?[path]:[];}catch{return [];}});
 return {ids:data.map(row=>row.id as string),paths};
}
export async function GET(){try{const {client}=await requireAdmin();const {ids,paths}=await leftovers(client);return json({pieces:ids.length,files:paths.length});}catch(error){return fail(error);}}
async function handleDELETE(request:NextRequest){try{
 checkOrigin(request);const {client}=await requireAdmin();const {ids,paths}=await leftovers(client);
 if(paths.length){
  const used=await client.from("site_posts").select("body").eq("category","cms:resource");
  if(used.error)throw new AccessError(503,"暂时无法核对资料文件，请稍后重试。");
  const kept=new Set(used.data.flatMap(row=>{try{return [JSON.parse(String(row.body))?.data?.objectPath];}catch{return [];}}));
  const remove=paths.filter(path=>!kept.has(path));
  if(remove.length){
   const removed=await client.storage.from("site-resources").remove(remove);
   if(removed.error)throw new AccessError(503,"附件删除失败，请稍后重试。");
   // Storage reports success even when its rules refuse a file, so check what was actually removed.
   if((removed.data?.length??0)<remove.length)throw new AccessError(503,"附件还删不掉：请先在 Supabase SQL Editor 执行 supabase/migrations/20261204_retire_board.sql，再点一次。");
  }
 }
 if(ids.length){const {error}=await client.from("site_posts").delete().in("id",ids);if(error)throw new AccessError(503,"旧展品删除失败，请稍后重试。");}
 return json({pieces:0,files:0});
}catch(error){return fail(error);}}
export const DELETE=revalidating(handleDELETE);
