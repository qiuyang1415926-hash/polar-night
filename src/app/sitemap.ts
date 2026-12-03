import type { MetadataRoute } from "next";
import { getPublishedArticles } from "@/lib/cms/public";
import { siteUrl } from "@/lib/career";
import { isElainaPost } from "@/lib/elaina";

/** The public pages and every published article, for search engines. Private pages (studio, account) are left out. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ["", "/guide", "/about", "/writing", "/aesthetics", "/research", "/resources", "/french", "/reading", "/board", "/mailbox"];
  const articles = await getPublishedArticles().catch(() => []);
  return [
    ...pages.map(path => ({ url: `${siteUrl}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : path === "/guide" || path === "/about" ? 0.9 : 0.6 })),
    ...articles.filter(post => !isElainaPost(post)).map(post => ({ url: `${siteUrl}/writing/${post.slug}`, lastModified: post.date ? new Date(post.date) : undefined, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
