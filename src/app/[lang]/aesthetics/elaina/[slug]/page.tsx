import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedArticles } from "@/lib/cms/public";
import { isElainaPost } from "@/lib/elaina";
import { ArticleBody } from "@/components/article-body";
import { OwnerEdit } from "@/components/owner-edit";
import {getTranslator} from "@/lib/i18n-server";
import { readingLabel } from "@/lib/i18n";
import { Morph, morphName } from "@/components/site/morph";
async function findPost(slug: string) { return (await getPublishedArticles()).find(post=>isElainaPost(post)&&post.slug===slug); }
export async function generateMetadata({params}:{params:Promise<{slug:string;lang:string}>}) {
  const [post,{t}]=await Promise.all([findPost((await params).slug),getTranslator(params)]);
  return {title:post?.title??t("笔记未找到","Note not found"),description:post?.excerpt};
}
export default async function ElainaPost({params}:{params:Promise<{slug:string;lang:string}>}) {
  const [post,{locale,t}]=await Promise.all([findPost((await params).slug),getTranslator(params)]);if(!post)notFound();
  return <article className="reading-page"><Link href="/aesthetics/elaina" className="text-link">{t("← 返回 elaina's space","← Back to elaina's space")}</Link><header><p className="eyebrow">ELAINA&apos;S SPACE / VIEWING NOTES</p><Morph name={morphName("elaina",post.slug)}><h1>{post.title}</h1></Morph><p className="article-date">{post.date} · {readingLabel(post.readingTime,locale)}</p></header><p className="article-lead">{post.excerpt}</p><ArticleBody body={post.body}/><OwnerEdit slug={post.slug}/><div className="article-end"><span>{t("暂时合上这一页","closing this page, for now")}</span><p>{t("故事之外，仍有余温。","Outside the story, some warmth remains.")}</p></div></article>;
}

/** Built on first visit, then kept at the edge like every other page (empty list: none are built ahead). */
export const dynamicParams = true;
export function generateStaticParams() { return []; }
