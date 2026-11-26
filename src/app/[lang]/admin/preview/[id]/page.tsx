import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { ArticleBody } from "@/components/article-body";
import { validId } from "@/lib/cms/validation";
export const metadata={title:"草稿预览",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function Preview({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;if(!validId(id)) notFound();
  let access;
  try {access=await requireAdmin();}catch(error){if(error instanceof AccessError && error.status===401) redirect("/sign-in");notFound();}
  const {data}=await access.client.from("site_posts").select("*").eq("id",id).maybeSingle();if(!data) notFound();
  return <article className="reading-page"><Link href="/admin" className="text-link">← 返回内容管理</Link><p className="auth-notice">私人预览 · 仅管理员可见 · {data.status==="published"?"已发布":"尚未公开"}</p><header><p className="eyebrow">{data.category}</p><h1>{data.title}</h1><p className="article-date">{data.published_on}</p></header><p className="article-lead">{data.excerpt}</p><ArticleBody body={data.body}/></article>;
}
