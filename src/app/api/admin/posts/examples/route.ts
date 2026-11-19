import {revalidating} from "@/lib/cms/public-cache";
import type { NextRequest } from "next/server";
import { articles } from "@/lib/articles";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { checkOrigin, json, fail, databaseError } from "@/lib/cms/http";
import { readExampleArticles } from "@/lib/cms/example-article-store";
import { exampleArticleCategory, exampleArticleSlug } from "@/lib/cms/example-articles";

export async function GET() {
  try {
    const { client } = await requireAdmin();
    const items = await readExampleArticles(client);
    return json({ items: items.map(({ slug, title, status }) => ({ slug, title, status })) });
  } catch (error) { return fail(error); }
}

async function handlePATCH(request: NextRequest) {
  try {
    checkOrigin(request);
    const { client } = await requireAdmin();
    if (Number(request.headers.get("content-length")) > 2000) throw new AccessError(413, "提交内容过大。");
    const input = await request.json();
    const item = articles.find(article => article.slug === input?.slug);
    if (!item || !["published", "archived"].includes(input?.status)) throw new AccessError(400, "请选择有效的示例文章和状态。");
    const { error } = await client.from("site_posts").upsert({ slug: exampleArticleSlug(item.slug), title: item.title, excerpt: "示例文章显示设置", category: exampleArticleCategory, status: "published", body: JSON.stringify({ version: 1, articleSlug: item.slug, hidden: input.status === "archived" }) }, { onConflict: "slug" });
    if (error) databaseError(error.code);
    const items = await readExampleArticles(client);
    return json({ items: items.map(({ slug, title, status }) => ({ slug, title, status })) });
  } catch (error) { return fail(error); }
}
export const PATCH=revalidating(handlePATCH);
