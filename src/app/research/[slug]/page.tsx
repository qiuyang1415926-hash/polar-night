import {notFound} from "next/navigation";
import Link from "next/link";
import {getPublicResearchGroups} from "@/lib/cms/public-documents";
import {ResearchViewer} from "@/components/research-viewer";
export const dynamic="force-dynamic";
export default async function ResearchDetail({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const entry=(await getPublicResearchGroups()).flatMap(group=>group.items).find(item=>item.slug===slug);if(!entry)notFound();return <section className="research-detail"><Link className="text-link" href="/research">← 返回趣味</Link><ResearchViewer work={entry.document.data}/></section>;}
