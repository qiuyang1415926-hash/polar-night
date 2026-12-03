import {getPublicProfile,getPublishedLinks,getPublishedResources} from "@/lib/cms/public-documents";
import {PageIntro} from "@/components/page-intro";
import {LinkShelf} from "@/components/link-shelf";
import {ProjectGrid} from "@/components/work/project-grid";
import {projects,resolveProjects} from "@/lib/career";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t("作品","Work"),description:t("项目、模拟、课程与开源作品。","Projects, simulations, courses and open-source work.")};}
/** Everything I have made, in one place: the selected work, then the sites and repositories from the library. */
export default async function Work({params}:{params:LangParams}){
 const [profile,links,resources,{locale,t}]=await Promise.all([getPublicProfile(),getPublishedLinks(),getPublishedResources(),getTranslator(params)]);
 const work=resolveProjects(projects(profile),resources.map(resource=>({title:resource.title,slug:resource.slug??""})));
 return <><PageIntro english="WORK" title={t("作品","Work")}/>
  <section className="ap-section ap-section-flush" aria-label={t("作品","Selected work")}><ProjectGrid projects={work} all locale={locale}/></section>
  {links.length>0&&<section id="links" className="link-module"><h2>{t("开源与网站","Open source & sites")}<span>{links.length}</span></h2><LinkShelf links={links}/></section>}
 </>;
}
