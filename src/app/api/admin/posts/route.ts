import {revalidating} from "@/lib/cms/public-cache";
import { managedCategoryFilter, isManagedCategory, isManagedSlug } from "@/lib/cms/documents";
import type { NextRequest } from "next/server";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { checkOrigin, json, fail, databaseError } from "@/lib/cms/http";
import { validatePost } from "@/lib/cms/validation";
import { articles } from "@/lib/articles";
export async function GET() {
  try { const {client}=await requireAdmin(); const {data,error}=await client.from("site_posts").select("*").not("category","in",managedCategoryFilter()).order("updated_at",{ascending:false}); if(error) databaseError(error.code);return json({posts:data}); } catch(error) {return fail(error);}
}
async function handlePOST(request: NextRequest) {
  try {
    checkOrigin(request);const {client}=await requireAdmin();
    if(Number(request.headers.get("content-length"))>450000) throw new AccessError(413,"文章内容过大。");
    const input=validatePost(await request.json());
    if(isManagedCategory(input.category)||isManagedSlug(input.slug))throw new AccessError(400,"此分类或网址由其他栏目使用，请在对应栏目编辑。 ");
    if(articles.some(article=>article.slug===input.slug)) throw new AccessError(409,"这个网址是现有示例文章使用的，请更换。");
    const {data,error}=await client.from("site_posts").insert(input).select().single();if(error) databaseError(error.code);return json({post:data},201);
  } catch(error) {return fail(error);}
}
export const POST=revalidating(handlePOST);
