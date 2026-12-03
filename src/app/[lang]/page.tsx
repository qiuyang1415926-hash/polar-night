import Image from "next/image";
import Link from "next/link";
import type {CSSProperties} from "react";
import {getSiteIndex} from "@/lib/cms/site-index";
import {getPublicHome,getPublicProfile,getPublishedResources} from "@/lib/cms/public-documents";
import {getPublishedArticles,getPublishedPhotos} from "@/lib/cms/public";
import {isElainaPost} from "@/lib/elaina";
import {shanghaiDate} from "@/lib/site-content";
import {homeTitles,localizeHome} from "@/lib/home";
import {displayName,primaryEmail,projects,resolveProjects} from "@/lib/career";
import {gridSrc} from "@/lib/media-library";
import {readingLabel} from "@/lib/i18n";
import {TitleCycler} from "@/components/home/title-cycler";
import {CoverWatcher} from "@/components/home/cover-watcher";
import {BlueHourPhotos} from "@/components/site/blue-hour";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
import {HomeTools} from "@/components/site/home-tools";
import {HomeIntroduction} from "@/components/home-introduction";
import {HeroSky} from "@/components/site/hero-sky";
import {SkyPanel} from "@/components/home/sky-panel";
import {Latest} from "@/components/home/latest";
import {ReadingShelf} from "@/components/reading/reading-shelf";
import {Greeting} from "@/components/home/greeting";
import {ProjectGrid} from "@/components/work/project-grid";

/**
 * The front page, read like a portfolio: who I am, the work, the writing, the photographs, then the
 * quieter things (the polar-night essay, tonight's sky, the reading shelf) and a way to get in touch.
 */
export default async function Home({params}:{params:LangParams}){
 const [{locale,t},home,profile,activity,allArticles,photos,resources]=await Promise.all([getTranslator(params),getPublicHome(),getPublicProfile(),getSiteIndex(),getPublishedArticles(),getPublishedPhotos(),getPublishedResources()]);
 const content=localizeHome(home,locale),today=shanghaiDate(new Date().toISOString());
 const articles=allArticles.filter(post=>!isElainaPost(post)).slice(0,3);
 const frames=photos.filter(photo=>!photo.example).slice(0,5);
 const work=resolveProjects(projects(profile),resources.map(resource=>({title:resource.title,slug:resource.slug??""})));
 const name=displayName(profile),headline=profile?.headline?.trim()||profile?.identity||"",email=primaryEmail(profile),cv=profile?.cv?.trim();
 return <>
  <section className="home-hero home-cover ap-cover">
   <BlueHourPhotos className="cover-photos" interval={12000}/>
   <div className="cover-shade" aria-hidden="true"/>
   <HeroSky/>
   <CoverWatcher/>
   <HomeTools today={today} items={activity.filter(item=>item.date).map(item=>({...item,description:item.description.slice(0,item.kind==="随记"?10000:400)}))}/>
   <div className="ap-cover-copy">
    <Greeting/>
    <h1 className="ap-name">{name}</h1>
    {headline&&<p className="ap-headline">{headline}</p>}
    {profile?.location&&<p className="ap-location">{profile.location}</p>}
    <div className="ap-actions">
     <a className="ap-pill" href="#contact">{t("联系我","Get in touch")}</a>
     <Link className="ap-chevron" href="/about">{t("关于我","About me")}</Link>
     {cv&&<a className="ap-chevron" href={cv} target="_blank" rel="noopener noreferrer">{t("简历","Résumé")}</a>}
    </div>
   </div>
   <a className="ap-scroll" href="#work" aria-label={t("往下看","Scroll to the work")}><span aria-hidden="true"/></a>
  </section>

  <section className="ap-section" id="work" aria-labelledby="work-title">
   <header className="ap-section-head"><h2 id="work-title">{t("作品","Selected work")}</h2><Link className="ap-chevron" href="/work">{t("全部作品","All work")}</Link></header>
   <ProjectGrid projects={work.slice(0,5)} locale={locale}/>
  </section>

  {articles.length>0&&<section className="ap-section" aria-labelledby="writing-title">
   <header className="ap-section-head"><h2 id="writing-title">{t("写作","Writing")}</h2><Link className="ap-chevron" href="/writing">{t("全部文章","All writing")}</Link></header>
   <div className="ap-writing">{articles.map((post,index)=><Link key={post.slug} href={`/writing/${post.slug}`} className="ap-card ap-article" style={{"--i":index} as CSSProperties}>
    <span className="ap-card-meta">{post.date} · {readingLabel(post.readingTime,locale)}</span>
    <h3>{post.title}</h3>
    {post.excerpt&&<p>{post.excerpt}</p>}
    <span className="ap-chevron" aria-hidden="true">{t("阅读","Read")}</span>
   </Link>)}</div>
  </section>}

  {frames.length>2&&<section className="ap-section" aria-labelledby="photos-title">
   <header className="ap-section-head"><h2 id="photos-title">{t("影像","Photography")}</h2><Link className="ap-chevron" href="/aesthetics">{t("全部影像","All photographs")}</Link></header>
   <div className="ap-frames">{frames.map((photo,index)=><Link key={photo.src} href="/aesthetics" className={index===0?"ap-frame is-lead":"ap-frame"} aria-label={photo.english||photo.title||photo.alt}>
    <Image src={gridSrc(photo.src)} alt={photo.alt||photo.title} fill unoptimized sizes={index===0?"(max-width:800px) 100vw, 640px":"(max-width:800px) 50vw, 320px"}/>
   </Link>)}</div>
  </section>}

  <section className="ap-band" aria-label={t("极夜","Polar night")}>
   <Image src={content.heroImage||"/images/mountain.jpg"} alt={content.heroAlt||t("山与湖","Mountain and lake")} unoptimized fill sizes="100vw"/>
   <div className="ap-band-copy"><TitleCycler titles={homeTitles(content,locale)}/></div>
  </section>
  <HomeIntroduction content={content}/>

  <section className="section-block home-now" aria-labelledby="home-now-title"><div className="section-heading"><h2 id="home-now-title">{t("此刻","Right now")}</h2></div><div className="home-now-grid"><SkyPanel locale={locale}/><Latest items={activity} locale={locale} today={today}/></div></section>
  <ReadingShelf locale={locale}/>

  <section className="ap-contact" id="contact" aria-labelledby="contact-title">
   <h2 id="contact-title">{t("聊聊吧。","Let’s talk.")}</h2>
   <p>{t("合作、研究机会，或者只是打个招呼。","Collaborations, research opportunities, or just hello.")}</p>
   <div className="ap-actions">
    {email&&<a className="ap-pill" href={`mailto:${email}`}>{email}</a>}
    <Link className="ap-chevron" href="/about#about-contact">{t("全部联系方式","All contacts")}</Link>
    <Link className="ap-chevron" href="/mailbox">{t("写进信箱","Leave a note")}</Link>
   </div>
  </section>

  <figure className="closing-quotation"><span className="quote-rule" aria-hidden="true"/><blockquote>{content.quote}</blockquote>{content.quoteBy&&<figcaption>— {content.quoteBy}</figcaption>}</figure>
 </>;
}
