import { getPublishedResources, getPublicTopics } from "@/lib/cms/public-documents";
export const dynamic="force-dynamic";
import { PageIntro } from "@/components/page-intro";
import { ResourceList } from "@/components/resource-list";
export const metadata = { title: "沿途的收藏" };
export default async function Resources() { const [resources,topics]=await Promise.all([getPublishedResources(),getPublicTopics()]); return <><PageIntro number="05" english="RESOURCES" title="沿途的收藏" description="Books, tools and ideas to return to." /><ResourceList resources={resources} topics={topics} /></>; }
