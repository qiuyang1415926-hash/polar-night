import Link from "next/link";
import Image from "next/image";
import { getPublishedArticles } from "@/lib/cms/public";
import { isElainaPost, parseArticleImage } from "@/lib/elaina";
import { getTranslator } from "@/lib/i18n-server";
import { readingLabel } from "@/lib/i18n";
import { Morph, morphName } from "@/components/site/morph";
export const dynamic = "force-dynamic";
export async function generateMetadata() { const {t}=await getTranslator(); return { title: "elaina's space", description: t("收藏喜欢的动漫、角色与故事，留下一些关于想象世界的私人笔记。","Favourite anime, characters and stories, with private notes on imagined worlds.") }; }
export default async function ElainaSpace() {
  const [{locale,t},all] = await Promise.all([getTranslator(),getPublishedArticles()]);
  const posts = all.filter(isElainaPost);
  return <><section className="elaina-intro"><Link href="/aesthetics" className="text-link">{t("← 返回 Aesthetics","← Back to Aesthetics")}</Link><p className="eyebrow">Aesthetics / a little world within</p><h1>elaina&apos;s <em>space</em><span>{t("那些故事，仍在心里旅行。","Those stories are still travelling inside me.")}</span></h1><p className="intro-description">{locale==="en"?<>A corner for favourite anime, characters and imagined landscapes.<br/>A shot, a line of dialogue, and the feeling that stays after the story ends.</>:<>留一处角落，收藏喜欢的动漫、角色与想象中的风景。<br/>也记下一个镜头、一句对白，和故事结束后仍未散去的心情。</>}</p><div className="elaina-marginalia"><span>Anime · characters · notes</span><span>{t("喜欢本身，就值得被记录。","Loving something is reason enough to write it down.")}</span></div></section><div className="collection-label"><span>{t("故事与收藏","Stories & keepsakes")} / {String(posts.length).padStart(2,"0")}</span><span>{t("来自想象世界的来信","Letters from imagined worlds")}</span></div>{posts.length ? <div className="elaina-posts">{posts.map(post=>{
    const cover=post.body.split(/\n\s*\n/).map(parseArticleImage).find(Boolean);
    return <Link className="elaina-post" key={post.slug} href={`/aesthetics/elaina/${post.slug}`}>{cover&&<div className="elaina-cover"><Image src={cover.src} alt={cover.alt} fill sizes="(max-width:700px) 100vw, 540px" unoptimized/></div>}<div className="elaina-post-copy"><time className="eyebrow">{post.date} / {readingLabel(post.readingTime,locale)}</time><Morph name={morphName("elaina",post.slug)}><h2>{post.title}</h2></Morph><p>{post.excerpt}</p><span className="text-link">{t("翻开这则笔记 ↗","Open this note ↗")}</span></div></Link>;
  })}</div> : <div className="elaina-empty"><span className="eyebrow">The first page</span><h2>{t("下一段旅程，从喜欢开始。","The next journey starts with something loved.")}</h2><p>{locale==="en"?<>No notes have been shared yet.<br/>Waiting for an anime worth introducing properly, or a character worth remembering.</>:<>这里还没有公开的笔记。<br/>等一部想认真介绍的动漫，或一个值得记住的角色。</>}</p><span className="elaina-empty-line" aria-hidden="true"/></div>}<p className="quiet-note">{t("关于动漫的私人观看笔记。作品与角色的相关权利归原作者及权利方所有。","Personal viewing notes on anime. All works and characters belong to their creators and rights holders.")}</p></>;
}
