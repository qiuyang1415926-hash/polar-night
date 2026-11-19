import {revalidating} from "@/lib/cms/public-cache";
import type { NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { requireAdmin,AccessError } from "@/lib/cms/admin";
import { checkOrigin,json,fail,databaseError } from "@/lib/cms/http";
import { isContentKind, contentCategory } from "@/lib/cms/documents";
import { validateDocument } from "@/lib/cms/document-validation";
import { checkResearchSection, readContent, initializeContent, documentRow, toContentEntry } from "@/lib/cms/document-store";
export async function GET(_request:Request,{params}:{params:Promise<{kind:string}>}){
 try{const {client}=await requireAdmin();const {kind}=await params;if(!isContentKind(kind))throw new AccessError(404,"栏目不存在。");return json(await readContent(client,kind));}catch(error){return fail(error);}
}
async function handlePOST(request:NextRequest,{params}:{params:Promise<{kind:string}>}){
 try{
  checkOrigin(request);const {client}=await requireAdmin();const {kind}=await params;if(!isContentKind(kind))throw new AccessError(404,"栏目不存在。");
  if(Number(request.headers.get("content-length"))>400000)throw new AccessError(413,"内容过大。");
  const raw=await request.json();
  if(raw.action==="initialize")return json(await initializeContent(client,kind));
  const current=await readContent(client,kind);if(!current.initialized)throw new AccessError(409,"请先启用此栏目的编辑。");
  if(kind==="profile"||kind==="home")throw new AccessError(409,"空间身份介绍已存在，请编辑已有介绍。");
  const document=validateDocument(kind,raw.document);const status=raw.status;
  if(!["draft","published"].includes(status))throw new AccessError(400,"状态不正确。");
  if(kind==="album"&&raw.status==="published"&&"items" in document.data&&!document.data.items.length)throw new AccessError(400,"请至少收录一项影像，空相册可保存为草稿。 ");
  await checkResearchSection(client,document,status);
  const {data,error}=await client.from("site_posts").insert({...documentRow(document),category:contentCategory(kind),slug:`cms-${kind}-${randomUUID()}`,status}).select().single();
  if(error)databaseError(error.code);return json({entry:toContentEntry(kind,data)},201);
 }catch(error){return fail(error);}
}
export const POST=revalidating(handlePOST);
