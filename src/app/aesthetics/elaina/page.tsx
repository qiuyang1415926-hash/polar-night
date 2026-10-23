import Link from "next/link";
import Image from "next/image";
import { getPublishedArticles } from "@/lib/cms/public";
import { isElainaPost, parseArticleImage } from "@/lib/elaina";
export const dynamic = "force-dynamic";
export const metadata = { title: "elaina's space", description: "收藏喜欢的动漫、角色与故事，留下一些关于想象世界的私人笔记。" };
export default async function ElainaSpace() {
  const posts = (await getPublishedArticles()).filter(isElainaPost);
  return <><section className="elaina-intro"><Link href="/aesthetics" className="text-link">← 返回 Aesthetics</Link><p className="eyebrow">Aesthetics / a little world within</p><h1>elaina&apos;s <em>space</em><span>那些故事，仍在心里旅行。</span></h1><p className="intro-description">留一处角落，收藏喜欢的动漫、角色与想象中的风景。<br/>也记下一个镜头、一句对白，和故事结束后仍未散去的心情。</p><div className="elaina-marginalia"><span>Anime · characters · notes</span><span>喜欢本身，就值得被记录。</span></div></section><div className="collection-label"><span>故事与收藏 / {String(posts.length).padStart(2,"0")}</span><span>来自想象世界的来信</span></div>{posts.length ? <div className="elaina-posts">{posts.map(post=>{
    const cover=post.body.split(/\n\s*\n/).map(parseArticleImage).find(Boolean);
    return <Link className="elaina-post" key={post.slug} href={`/aesthetics/elaina/${post.slug}`}>{cover&&<div className="elaina-cover"><Image src={cover.src} alt={cover.alt} fill sizes="(max-width:700px) 100vw, 540px" unoptimized/></div>}<div className="elaina-post-copy"><time className="eyebrow">{post.date} / {post.readingTime}阅读</time><h2>{post.title}</h2><p>{post.excerpt}</p><span className="text-link">翻开这则笔记 ↗</span></div></Link>;
  })}</div> : <div className="elaina-empty"><span className="eyebrow">The first page</span><h2>下一段旅程，从喜欢开始。</h2><p>这里还没有公开的笔记。<br/>等一部想认真介绍的动漫，或一个值得记住的角色。</p><span className="elaina-empty-line" aria-hidden="true"/></div>}<p className="quiet-note">关于动漫的私人观看笔记。作品与角色的相关权利归原作者及权利方所有。</p></>;
}
