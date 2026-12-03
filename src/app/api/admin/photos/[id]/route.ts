import {revalidating} from "@/lib/cms/public-cache";
import type { NextRequest } from "next/server";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { checkOrigin, json, fail, databaseError } from "@/lib/cms/http";
import { validatePicture, validId } from "@/lib/cms/validation";
async function handlePATCH(request: NextRequest,{params}:{params:Promise<{id:string}>}) {
  try {
    checkOrigin(request);const {client}=await requireAdmin();const {id}=await params;
    if(!validId(id)) throw new AccessError(400,"图片编号不正确。");
    const raw=await request.json();const input=validatePicture(raw);
    if(typeof raw.updated_at!=="string") throw new AccessError(400,"请刷新后再保存。");
    const {data,error}=await client.from("site_photos").update(input).eq("id",id).eq("updated_at",raw.updated_at).select().maybeSingle();
    // The date column comes with a migration: until it is run, say so instead of a vague failure.
    if(error&&"taken_on" in input&&(error.code==="PGRST204"||error.code==="42703"))throw new AccessError(503,"照片日期需要先在 Supabase 运行迁移 20261203_photo_dates.sql。");
    if(error) databaseError(error.code);if(!data) throw new AccessError(409,"图片信息已在其他窗口更新，请重新打开。");return json({photo:data});
  } catch(error) {return fail(error);}
}
export const PATCH=revalidating(handlePATCH);
