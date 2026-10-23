import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedArticles } from "@/lib/cms/public";
import { isElainaPost } from "@/lib/elaina";
import { ArticleBody } from "@/components/article-body";
export const dynamic = "force-dynamic";
async function findPost(slug: string) { return (await getPublishedArticles()).find(post=>isElainaPost(post)&&post.slug===slug); }
export async function generateMetadata({params}:{params:Promise<{slug:string}>}) {
  const post=await findPost((await params).slug);
  return {title:post?.title??"笔记未找到",description:post?.excerpt};
}
export default async function ElainaPost({params}:{params:Promise<{slug:string}>}) {
  const post=await findPost((await params).slug);if(!post)notFound();
  return <article className="reading-page"><Link href="/aesthetics/elaina" className="text-link">← 返回 elaina&apos;s space</Link><header><p className="eyebrow">ELAINA&apos;S SPACE / VIEWING NOTES</p><h1>{post.title}</h1><p className="article-date">{post.date} · {post.readingTime}阅读</p></header><p className="article-lead">{post.excerpt}</p><ArticleBody body={post.body}/><div className="article-end"><span>— 暂时合上这一页 —</span><p>故事之外，仍有余温。</p></div></article>;
}
