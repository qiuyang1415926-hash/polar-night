import { isElainaPost } from "@/lib/elaina";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedArticles } from "@/lib/cms/public";
export const dynamic="force-dynamic";
import { ArticleBody } from "@/components/article-body";


export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const articles = (await getPublishedArticles()).filter(post=>!isElainaPost(post));
  const article = articles.find(item => item.slug === slug);
  return { title: article?.title ?? "文章未找到", description: article?.excerpt };
}
export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const articles = (await getPublishedArticles()).filter(post=>!isElainaPost(post));
  const article = articles.find(item => item.slug === slug);
  if (!article) notFound();
  const next = articles.length>1 ? articles[(articles.indexOf(article)+1)%articles.length] : null;
  return <article className="reading-page">
    <Link href="/writing" className="text-link">← 返回全部文字</Link>
    <header><h1>{article.title}</h1><p className="article-date">{article.date} · {article.readingTime}阅读</p></header>
    <p className="article-lead">{article.excerpt}</p>
    <ArticleBody body={article.body}/>
    <div className="article-end"><span>— 全文完 —</span><p>{article.example ? "本文为网站示例创作，供展示阅读体验。" : "谢谢你在这里，停留了一会儿。"}</p></div>
    {next && <Link className="next-article" href={`/writing/${next.slug}`}><span className="eyebrow">继续阅读</span><h2>{next.title} ↗</h2></Link>}
  </article>;
}
