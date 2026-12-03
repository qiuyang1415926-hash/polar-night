import Image from "next/image";
import Link from "next/link";
import {getSiteIndex} from "@/lib/cms/site-index";
import {getPublicHome,getPublicProfile,getPublishedResources} from "@/lib/cms/public-documents";
import {getPublishedArticles} from "@/lib/cms/public";
import {isElainaPost} from "@/lib/elaina";
import {shanghaiDate} from "@/lib/site-content";
import {sections} from "@/lib/content";
import {homeGuide,homeTitles,localizeHome} from "@/lib/home";
import {HomeGuide} from "@/components/home/home-guide";
import {TitleCycler} from "@/components/home/title-cycler";
import {CoverWatcher} from "@/components/home/cover-watcher";
import {CosmosCover} from "@/components/home/cosmos-cover";
import {ProjectGrid} from "@/components/work/project-grid";
import {displayName,projects,resolveProjects} from "@/lib/career";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
import {HomeTools} from "@/components/site/home-tools";
import {HomeIntroduction} from "@/components/home-introduction";
import {HeroSky} from "@/components/site/hero-sky";
import {SectionSymbol} from "@/components/site/section-symbol";
import {Term} from "@/components/site/term";
import {Morph,morphName} from "@/components/site/morph";
import {SkyPanel} from "@/components/home/sky-panel";
import {Latest} from "@/components/home/latest";
import {ReadingShelf} from "@/components/reading/reading-shelf";
export default async function Home({params}:{params:LangParams}){
 const [{locale,t},home,activity,allArticles,profile,resources]=await Promise.all([getTranslator(params),getPublicHome(),getSiteIndex(),getPublishedArticles(),getPublicProfile(),getPublishedResources()]);
 const work=resolveProjects(projects(profile),resources.map(resource=>({title:resource.title,slug:resource.slug??""})));
 const name=displayName(profile),headline=profile?.headline?.trim()||profile?.identity||"",cv=profile?.cv?.trim();
 const content=localizeHome(home,locale),today=shanghaiDate(new Date().toISOString());
 const articles=allArticles.filter(post=>!isElainaPost(post));
 return <>
  <section className="home-hero home-cover">
   <CosmosCover/>
   <div className="cover-shade" aria-hidden="true"/>
   <HeroSky/>
   <CoverWatcher/>
   <HomeTools today={today} items={activity.filter(item=>item.date).map(item=>({...item,description:item.description.slice(0,item.kind==="随记"?10000:400)}))}/>
   <div className="hero-title-row"><div className="hero-title-wrap"><TitleCycler titles={homeTitles(content,locale)}/></div><HomeGuide {...homeGuide(home,locale)}/></div>
   <div className="hero-bottom"><p className="hero-english">{content.intro}</p><Link href="#me" className="text-link hero-explore">Explore <span aria-hidden="true">↓</span></Link></div>
  </section>
  <section className="ap-me" id="me" aria-labelledby="me-name">
   {/* eslint-disable-next-line @next/next/no-img-element -- the studio portrait, already sized by the photo library */}
   {profile?.avatar&&<img className="ap-me-avatar" src={profile.avatar} alt="" width={112} height={112} loading="lazy" decoding="async"/>}
   <h2 id="me-name" className="ap-name">{name}</h2>
   {headline&&<p className="ap-headline">{headline}</p>}
   {profile?.location&&<p className="ap-location">{profile.location}</p>}
   <div className="ap-actions">
    <Link className="ap-pill" href="/about#about-contact">{t("联系我","Get in touch")}</Link>
    <Link className="ap-chevron" href="/about">{t("关于我","About me")}</Link>
    {cv&&<a className="ap-chevron" href={cv} target="_blank" rel="noopener noreferrer">{t("简历","Résumé")}</a>}
   </div>
  </section>
  <section className="ap-section ap-work" id="work" aria-labelledby="work-title">
   <header className="ap-section-head"><h2 id="work-title">{t("作品","Selected work")}</h2><Link className="ap-chevron" href="/work">{t("全部作品","All work")}</Link></header>
   <ProjectGrid projects={work.slice(0,5)} locale={locale}/>
  </section>
  <HomeIntroduction content={content}/>
  <section className="hero-image"><Image src={content.heroImage||"/images/mountain.jpg"} alt={content.heroAlt||t("山与湖","Mountain and lake")} unoptimized fill sizes="(max-width:800px) 100vw,1200px"/>{content.heroCaption&&<div className="image-overlay"><span>{content.heroCaption}</span></div>}</section>
  <section className="section-block" id="explore"><div className="section-heading"><h2 className="section-title-symbol"><Term name="极光带"/><SectionSymbol kind="aurora"/></h2></div>
   <div className="path-list">{sections.map(section=><article className="path-row" key={section.href}><span className="path-number">{section.number}</span><h3><Term name={section.title}/></h3><Link className="path-destination" href={section.href}><p>{locale==="en"?<><span className="path-kicker">{section.navEn}</span>{section.description}</>:section.description}</p><span className="path-arrow" aria-hidden="true">↗</span><span className="sr-only">{t(`进入${section.nav}`,`Go to ${section.navEn}`)}</span></Link></article>)}</div>
  </section>
  <section className="section-block selected"><div className="section-heading"><h2 className="section-title-symbol"><Term name="星轨"/><SectionSymbol kind="orbit"/></h2></div>
   <div className="featured-grid">{articles[0]?<Link href={`/writing/${articles[0].slug}`} className="featured-writing"><span className="featured-kicker">{t("最新文字","Latest writing")} · {articles[0].date}</span><Morph name={morphName("article",articles[0].slug)}><h3>{articles[0].title}</h3></Morph><p>{articles[0].excerpt}</p><span className="text-link home-action">Read <span aria-hidden="true">↗</span></span></Link>:<Link href="/writing" className="featured-writing"><h3>{t("在晨昏之间，留一页文字","A page, kept between dusk and dawn")}</h3><span className="text-link home-action">Read <span aria-hidden="true">↗</span></span></Link>}
    <Link href="/research#life" className="featured-research"><div className="pixel-art" aria-hidden="true">{Array.from({length:40},(_,i)=><span key={i} className={[4,10,12,18,19,20,27,28].includes(i)?'lit':''} style={{animationDelay:`${(i%8)*90+Math.floor(i/8)*60}ms`}}/>)}</div><h3>{t("简单规则，无限可能","Simple rules, endless possibilities")}</h3><span className="text-link home-action">Play <span aria-hidden="true">↗</span></span></Link>
   </div>
  </section>
  <section className="section-block home-now" aria-labelledby="home-now-title"><div className="section-heading"><h2 id="home-now-title">{t("此刻","Right now")}</h2></div><div className="home-now-grid"><SkyPanel locale={locale}/><Latest items={activity} locale={locale} today={today}/></div></section>
  <ReadingShelf locale={locale}/>
  <section className="home-mailbox"><div><h2>{t("把一束微光，寄到这里。","Send a little light this way.")}</h2></div><Link href="/mailbox" className="text-link home-action" aria-label={t("Write — 打开信箱","Write — open the mailbox")}>Write <span aria-hidden="true">↗</span></Link></section>
  <figure className="closing-quotation"><span className="quote-rule" aria-hidden="true"/><blockquote>{content.quote}</blockquote>{content.quoteBy&&<figcaption>— {content.quoteBy}</figcaption>}</figure>
 </>;
}
