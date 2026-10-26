import Link from "next/link";
import {notFound} from "next/navigation";
import {getPublishedResources} from "@/lib/cms/public-documents";
import {ArticleBody} from "@/components/article-body";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const entry=(await getPublishedResources()).find(item=>item.slug===slug);return {title:entry?.title??"资料未找到",description:entry?.description};}
export default async function ResourcePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const entry=(await getPublishedResources()).find(item=>item.slug===slug);if(!entry)notFound();
 return <article className="reading-page"><Link href="/resources" className="text-link">← 返回资料</Link><header><p className="eyebrow">{entry.category}</p><h1>{entry.title}</h1>{entry.label&&<p className="article-date">{entry.label}</p>}</header>{entry.body?<ArticleBody body={entry.body}/>:<p className="article-lead">{entry.description}</p>}{entry.fileUrl&&<p><a className="text-link" href={entry.fileUrl} target="_blank" rel="noopener noreferrer">打开 PDF 文件 ↗</a></p>}{entry.url&&<a className="text-link" href={entry.url} target="_blank" rel="noopener noreferrer">打开相关资源 ↗</a>}</article>;
}
