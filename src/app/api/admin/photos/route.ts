import {revalidating} from "@/lib/cms/public-cache";
import type { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { checkOrigin, json, fail, databaseError } from "@/lib/cms/http";
import { imageExtension } from "@/lib/cms/validation";
import {readPhotos,photoPreviews} from "@/lib/cms/photo-library";
import {imageKitConfig,uploadImageKit,rollbackImageKit} from "@/lib/cms/imagekit";
export const runtime="nodejs";
export async function GET() {
  try {
    const {client}=await requireAdmin();
    return json({photos:await photoPreviews(client,await readPhotos(client))});
  } catch(error) {return fail(error);}
}
async function handlePOST(request: NextRequest) {
  try {
    checkOrigin(request);const {client,user}=await requireAdmin();
    if(Number(request.headers.get("content-length"))>11*1024*1024) throw new AccessError(413,"照片请控制在 10 MB 以内。");
    const form=await request.formData();const file=form.get("file");
    if(!(file instanceof File) || file.size===0 || file.size>10*1024*1024) throw new AccessError(400,"请选择 10 MB 以内的照片。");
    const bytes=new Uint8Array(await file.arrayBuffer());const extension=imageExtension(bytes);
    if(!extension) throw new AccessError(400,"只支持 JPEG、PNG 或 WebP 图片，不支持 SVG、GIF 和其他格式。");
    const cloud=imageKitConfig();
    const object_path=cloud?await uploadImageKit(file,user.id,extension):`${user.id}/${randomUUID()}.${extension}`;
    const upload=cloud?{error:null}:await client.storage.from("site-media").upload(object_path,bytes,{contentType:`image/${extension==='jpg'?'jpeg':extension}`,upsert:false});
    if(upload.error) throw new AccessError(503,"图片上传失败，请重试。");
    const {data,error}=await client.from("site_photos").insert({object_path,title:file.name.slice(0,160),alt:file.name.slice(0,160),status:"draft"}).select().single();
    if(error) {try{if(cloud)await rollbackImageKit(object_path);else await client.storage.from("site-media").remove([object_path]);}catch{/* Keep the database error visible; unattached cloud files can be reviewed in ImageKit. */}databaseError(error.code);}
    return json({photo:data},201);
  } catch(error) {return fail(error);}
}
export const POST=revalidating(handlePOST);
