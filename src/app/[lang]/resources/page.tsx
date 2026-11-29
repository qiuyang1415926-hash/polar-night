import { getPublishedResources, getPublicTopics, getPublishedLinks } from "@/lib/cms/public-documents";
import { PageIntro } from "@/components/page-intro";
import { ResourceList } from "@/components/resource-list";
import { LinkShelf } from "@/components/link-shelf";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t("沿途的收藏","Finds Along the Way")};}
export default async function Resources({params}:{params:LangParams}) { const [resources,topics,links,{t}]=await Promise.all([getPublishedResources(),getPublicTopics(),getPublishedLinks(),getTranslator(params)]); return <><PageIntro number="05" english="RESOURCES" title={t("沿途的收藏","Finds along the way")} />{links.length>0&&<section id="links" className="link-module"><h2>{t("网站与项目","Sites & projects")}<span>{links.length}</span></h2><LinkShelf links={links}/></section>}<ResourceList resources={resources} topics={topics} /></>; }
