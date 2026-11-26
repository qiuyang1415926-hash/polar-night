import Link from "next/link";
import Image from "next/image";
import { getPublishedArticles } from "@/lib/cms/public";
import { getReadingList } from "@/lib/cms/public-documents";
import { isStory } from "@/lib/cms/documents";
import { isElainaPost, parseArticleImage } from "@/lib/elaina";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
import { readingLabel } from "@/lib/i18n";
import { Morph, morphName } from "@/components/site/morph";
import { SplitTitle } from "@/components/split-title";
import { QuoteOfTheDay, StoryShelf } from "@/components/elaina/story-shelf";
import { typeLabel } from "@/components/reading/reading-card";
export async function generateMetadata({params}:{params:LangParams}) { const {t}=await getTranslator(params); return { title: "elaina's space", description: t("收藏喜欢的番剧、漫画与角色，写下故事留在心里的回声。","Favourite anime, manga and characters, and the echoes their stories leave behind.") }; }
export default async function ElainaSpace({params}:{params:LangParams}) {
  const [{locale,t},all,reading] = await Promise.all([getTranslator(params),getPublishedArticles(),getReadingList()]);
  const posts = all.filter(isElainaPost), stories = reading.filter(item => isStory(item.type));
  const wanted = stories.filter(item => item.status === "plan"), quotes = stories.filter(item => item.quote).length;
  const day = Math.floor(Date.parse(new Date().toISOString().slice(0, 10)) / 86400000);
  const passport = [
    { value: stories.filter(item => item.type === "anime" && item.status !== "plan").length, label: t("部番剧", "anime") },
    { value: stories.filter(item => item.type === "manga" && item.status !== "plan").length, label: t("部漫画", "manga") },
    { value: posts.length, label: t("篇手记", "notes") },
    { value: quotes, label: t("句台词", "lines kept") },
  ];
  return <div className="elaina-page">
    <span className="elaina-sparkles" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</span>
    <section className="elaina-hero">
      <Link href="/aesthetics" className="text-link">{t("← 返回影像","← Back to Images")}</Link>
      <p className="eyebrow">{t("魔女的旅行手帐","A travelling witch's journal")}</p>
      <h1 aria-label="elaina’s space"><SplitTitle text="elaina’s"/> <em>space</em></h1>
      <p className="elaina-lede">{t("那些故事，仍在心里旅行。这里收藏喜欢的番剧、漫画与角色，也记下一个镜头、一句对白，和故事结束后仍未散去的心情。","Those stories are still travelling inside me. A corner for favourite anime, manga and characters — a shot, a line, and the feeling that lingers after the end.")}</p>
      <dl className="elaina-passport">{passport.map(stamp => <div key={stamp.label}><dd>{stamp.value}</dd><dt>{stamp.label}</dt></div>)}</dl>
    </section>
    <QuoteOfTheDay items={stories} seed={day}/>
    <section className="elaina-section" aria-labelledby="stories-title">
      <div className="section-heading"><h2 id="stories-title">{t("番剧与漫画推荐","Anime & manga, recommended")}</h2><span className="section-aside">{t("贴上胶带的，都是愿意推荐给你的","Taped in: the ones I'd hand to you")}</span></div>
      <StoryShelf items={stories}/>
      {wanted.length>0&&<aside className="elaina-wishlist"><h3>{t("想看清单","Want to watch")}</h3><ul>{wanted.map(item=><li key={item.slug}><span aria-hidden="true">☐</span>{item.link?<a href={item.link} target="_blank" rel="noopener noreferrer">{item.title}</a>:item.title}<small>{typeLabel(item.type,locale)}</small></li>)}</ul></aside>}
    </section>
    <section className="elaina-section" aria-labelledby="notes-title">
      <div className="section-heading"><h2 id="notes-title">{t("观后手记","Viewing notes")}</h2><span className="section-aside">{t(`来自想象世界的来信 · ${posts.length}`,`Letters from imagined worlds · ${posts.length}`)}</span></div>
      {posts.length ? <div className="elaina-posts">{posts.map(post=>{
        const cover=post.body.split(/\n\s*\n/).map(parseArticleImage).find(Boolean);
        return <Link className="elaina-post" key={post.slug} href={`/aesthetics/elaina/${post.slug}`}>{cover&&<div className="elaina-cover"><Image src={cover.src} alt={cover.alt} fill sizes="(max-width:700px) 100vw, 540px" unoptimized/></div>}<div className="elaina-post-copy"><time className="eyebrow">{post.date} / {readingLabel(post.readingTime,locale)}</time><Morph name={morphName("elaina",post.slug)}><h2>{post.title}</h2></Morph><p>{post.excerpt}</p><span className="text-link">{t("翻开这则笔记 ↗","Open this note ↗")}</span></div></Link>;
      })}</div> : <div className="elaina-empty"><span className="eyebrow">The first page</span><h2>{t("下一段旅程，从喜欢开始。","The next journey starts with something loved.")}</h2><p>{t("这里还没有公开的笔记。","No notes have been shared yet.")}</p></div>}
    </section>
    <p className="quiet-note elaina-rights">{t("关于动漫的私人观看笔记与推荐。作品、角色与图片的相关权利归原作者及权利方所有。","Personal viewing notes and recommendations. All works, characters and images belong to their creators and rights holders.")}</p>
  </div>;
}
