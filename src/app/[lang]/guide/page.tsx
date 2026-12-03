import type {CSSProperties} from "react";
import {getPublicHome,getPublicProfile,getPublishedLinks,getPublishedResources} from "@/lib/cms/public-documents";
import {PageIntro} from "@/components/page-intro";
import {LinkShelf} from "@/components/link-shelf";
import {LinkedText} from "@/components/linked-text";
import {ProjectGrid} from "@/components/work/project-grid";
import {projects,resolveProjects} from "@/lib/career";
import {homeGuide} from "@/lib/home";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t("指南","Guide"),description:t("怎样逛这个网站，以及我做过的东西。","How to find your way around this site, and the things I have made.")};}
/**
 * The guide, opened from the button beside the wordmark: first the studio's tips for enjoying the site
 * (Home → 食用指南), then the work, numbered, then the sites and repositories from the library.
 */
export default async function Guide({params}:{params:LangParams}){
 const [home,profile,links,resources,{locale,t}]=await Promise.all([getPublicHome(),getPublicProfile(),getPublishedLinks(),getPublishedResources(),getTranslator(params)]);
 const guide=homeGuide(home,locale);
 const work=resolveProjects(projects(profile),resources.map(resource=>({title:resource.title,slug:resource.slug??""})));
 return <><PageIntro english="GUIDE" title={t("指南","Guide")}/>
  {guide.tips.length>0&&<section className="ap-section ap-section-flush guide-tips" aria-labelledby="guide-tips-title">
   <header className="ap-section-head"><h2 id="guide-tips-title">{guide.title}</h2></header>
   <ol className="guide-list">{guide.tips.map((tip,index)=><li key={index} style={{"--i":index,"--tone":index%6} as CSSProperties}><span className="guide-no" aria-hidden="true">{index+1}</span><p><LinkedText text={tip}/></p></li>)}</ol>
  </section>}
  <section className="ap-section" aria-labelledby="guide-work-title">
   <header className="ap-section-head"><h2 id="guide-work-title">{t("作品","Selected work")}</h2></header>
   <ProjectGrid projects={work} all locale={locale}/>
  </section>
  {links.length>0&&<section id="links" className="link-module"><h2>{t("开源与网站","Open source & sites")}<span>{links.length}</span></h2><LinkShelf links={links}/></section>}
 </>;
}
