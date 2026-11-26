import { isElainaPost } from "@/lib/elaina";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedArticles } from "@/lib/cms/public";
import {getTranslator} from "@/lib/i18n-server";
import { readingLabel } from "@/lib/i18n";
import { Morph, morphName } from "@/components/site/morph";
import { ArticleBody } from "@/components/article-body";
import { OwnerEdit } from "@/components/owner-edit";


export async function generateMetadata({ params }: { params:Promise<{slug:string;lang:string}> }) {
  const { slug } = await params;
  const [{ t }, all] = await Promise.all([getTranslator(params), getPublishedArticles()]);
  const article = all.filter(post=>!isElainaPost(post)).find(item => item.slug === slug);
  return { title: article?.title ?? t("文章未找到", "Piece not found"), description: article?.excerpt };
}
export default async function Article({ params }: { params:Promise<{slug:string;lang:string}> }) {
  const { slug } = await params;
  const [{ locale, t }, all] = await Promise.all([getTranslator(params), getPublishedArticles()]);
  const articles = all.filter(post=>!isElainaPost(post));
  const article = articles.find(item => item.slug === slug);
  if (!article) notFound();
  const next = articles.length>1 ? articles[(articles.indexOf(article)+1)%articles.length] : null;
  return <article className="reading-page">
    <Link href="/writing" className="text-link">{t("← 返回全部文字", "← All writing")}</Link>
    <header><Morph name={morphName("article", article.slug)}><h1>{article.title}</h1></Morph><p className="article-date">{article.date} · {readingLabel(article.readingTime, locale)}</p></header>
    {locale==="en"&&/\p{Script=Han}/u.test(article.title+article.excerpt)&&<p className="language-note">This piece is written in Chinese.</p>}
    <p className="article-lead">{article.excerpt}</p>
    <ArticleBody body={article.body}/><OwnerEdit slug={article.slug}/>
    <div className="article-end"><span>{t("全文完", "fin")}</span><p>{article.example ? t("本文为网站示例创作，供展示阅读体验。", "A sample piece, written to show the reading experience.") : t("谢谢你在这里，停留了一会儿。", "Thank you for staying a while.")}</p></div>
    {next && <Link className="next-article" href={`/writing/${next.slug}`}><span className="eyebrow">{t("继续阅读", "Keep reading")}</span><h2>{next.title} ↗</h2></Link>}
  </article>;
}

/** Built on first visit, then kept at the edge like every other page (empty list: none are built ahead). */
export const dynamicParams = true;
export function generateStaticParams() { return []; }
