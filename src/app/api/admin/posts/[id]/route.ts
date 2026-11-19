import {revalidating} from "@/lib/cms/public-cache";
import { managedCategoryFilter, isManagedCategory, isManagedSlug } from "@/lib/cms/documents";
import type { NextRequest } from "next/server";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { checkOrigin, json, fail, databaseError } from "@/lib/cms/http";
import { validatePost, validId } from "@/lib/cms/validation";
import { articles } from "@/lib/articles";
async function handlePATCH(request: NextRequest,{params}:{params:Promise<{id:string}>}) {
  try {
    checkOrigin(request);const {client}=await requireAdmin();const {id}=await params;
    if(!validId(id)) throw new AccessError(400,"文章编号不正确。");
    if(Number(request.headers.get("content-length"))>450000) throw new AccessError(413,"文章内容过大。");
    const raw=await request.json();const input=validatePost(raw);
    if(typeof raw.updated_at!=="string") throw new AccessError(400,"请刷新后再保存。");
    if(isManagedCategory(input.category)||isManagedSlug(input.slug))throw new AccessError(400,"此分类或网址由其他栏目使用，请在对应栏目编辑。 ");
    if(articles.some(article=>article.slug===input.slug)) throw new AccessError(409,"这个网址已被示例文章使用。");
    const {data,error}=await client.from("site_posts").update(input).eq("id",id).not("category","in",managedCategoryFilter()).eq("updated_at",raw.updated_at).select().maybeSingle();
    if(error) databaseError(error.code);if(!data) throw new AccessError(409,"内容已在其他窗口更新，请重新打开再编辑。");return json({post:data});
  } catch(error) {return fail(error);}
}
export const PATCH=revalidating(handlePATCH);
