import Link from "next/link";
import {notFound} from "next/navigation";
import {getPublishedResources} from "@/lib/cms/public-documents";
import {ArticleBody} from "@/components/article-body";
import {getTranslator} from "@/lib/i18n-server";
import {resourceFormat} from "@/lib/cms/resource-file";
export async function generateMetadata({params}:{params:Promise<{slug:string;lang:string}>}){const {slug}=await params;const [{t},all]=await Promise.all([getTranslator(params),getPublishedResources()]);const entry=all.find(item=>item.slug===slug);return {title:entry?.title??t("资料未找到","Resource not found"),description:entry?.description};}
export default async function ResourcePage({params}:{params:Promise<{slug:string;lang:string}>}){
 const {slug}=await params;const [{t},all]=await Promise.all([getTranslator(params),getPublishedResources()]);const entry=all.find(item=>item.slug===slug);if(!entry)notFound();
 return <article className="reading-page"><Link href="/resources" className="text-link">{t("← 返回资料","← Back to the library")}</Link><header><p className="eyebrow">{entry.category}</p><h1>{entry.title}</h1>{entry.label&&<p className="article-date">{entry.label}</p>}</header>{entry.body?<ArticleBody body={entry.body}/>:<p className="article-lead">{entry.description}</p>}{entry.fileUrl&&entry.objectPath&&(()=>{const format=resourceFormat(entry.objectPath);return <p><a className="text-link" href={entry.fileUrl} target={format?.inline?"_blank":undefined} rel="noopener noreferrer">{format?.inline?t(`打开 ${format.label} ↗`,`Open the ${format.label} ↗`):t(`下载 ${format?.label??""} 文件 ↓`,`Download the ${format?.label??""} file ↓`)}</a></p>;})()}{entry.url&&<a className="text-link" href={entry.url} target="_blank" rel="noopener noreferrer">{t("打开相关资源 ↗","Open the resource ↗")}</a>}</article>;
}

/** Built on first visit, then kept at the edge like every other page (empty list: none are built ahead). */
export const dynamicParams = true;
export function generateStaticParams() { return []; }
