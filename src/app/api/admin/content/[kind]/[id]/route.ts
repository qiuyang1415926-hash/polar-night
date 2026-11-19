import {revalidating} from "@/lib/cms/public-cache";
import {researchLayoutSlug} from "@/lib/research";
import type { NextRequest } from "next/server";
import { requireAdmin,AccessError } from "@/lib/cms/admin";
import { checkOrigin,json,fail,databaseError } from "@/lib/cms/http";
import { isContentKind,contentCategory,manifestSlug } from "@/lib/cms/documents";
import { validateDocument } from "@/lib/cms/document-validation";
import { checkResearchSection,documentRow,toContentEntry } from "@/lib/cms/document-store";
import { validId } from "@/lib/cms/validation";
async function handlePATCH(request:NextRequest,{params}:{params:Promise<{kind:string;id:string}>}){
 try{
  checkOrigin(request);const {client}=await requireAdmin();const {kind,id}=await params;
  if(!isContentKind(kind)||!validId(id))throw new AccessError(404,"内容不存在。");
  if(Number(request.headers.get("content-length"))>400000)throw new AccessError(413,"内容过大。");
  const raw=await request.json();const document=validateDocument(kind,raw.document);
  if(!["draft","published","archived"].includes(raw.status)||typeof raw.updated_at!=="string")throw new AccessError(400,"状态或版本不正确，请刷新重试。");
  if(kind==="album"&&raw.status==="published"&&"items" in document.data&&!document.data.items.length)throw new AccessError(400,"请至少收录一项影像，空相册可保存为草稿。 ");
  await checkResearchSection(client,document,raw.status);
  const {data,error}=await client.from("site_posts").update({...documentRow(document),status:raw.status}).eq("id",id).eq("category",contentCategory(kind)).neq("slug",manifestSlug(kind)).neq("slug",researchLayoutSlug).eq("updated_at",raw.updated_at).select().maybeSingle();
  if(error)databaseError(error.code);if(!data)throw new AccessError(409,"内容已在其他窗口更新，请重新打开再编辑。");
  return json({entry:toContentEntry(kind,data)});
 }catch(error){return fail(error);}
}
export const PATCH=revalidating(handlePATCH);
