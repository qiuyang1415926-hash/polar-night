import { getPublishedResources, getPublicTopics } from "@/lib/cms/public-documents";
export const dynamic="force-dynamic";
import { PageIntro } from "@/components/page-intro";
import { ResourceList } from "@/components/resource-list";
import { getTranslator } from "@/lib/i18n-server";
export async function generateMetadata(){const {t}=await getTranslator();return {title:t("沿途的收藏","Finds Along the Way")};}
export default async function Resources() { const [resources,topics,{t}]=await Promise.all([getPublishedResources(),getPublicTopics(),getTranslator()]); return <><PageIntro number="05" english="RESOURCES" title={t("沿途的收藏","Finds along the way")} description="Books, tools and ideas to return to." /><ResourceList resources={resources} topics={topics} /></>; }
