import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { AdminStudio } from "@/components/admin/admin-studio";
export const metadata={title:"内容管理",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function Admin({searchParams}:{searchParams:Promise<{tab?:string}>}) {
  try { await requireAdmin(); }
  catch(error) {
    if(error instanceof AccessError && error.status===401) redirect("/sign-in");
    return <section className="signin-page"><p className="eyebrow">Private desk</p><h1>{error instanceof AccessError && error.status===403 ? "这里是私人书桌。" : "书桌正在准备。"}</h1><p>{error instanceof AccessError ? error.message : "暂时无法连接，请稍后重试。"}</p><Link href="/account" className="text-link">返回我的空间</Link></section>;
  }
  const {tab}=await searchParams;
  return <AdminStudio initialTab={typeof tab==="string"?tab:undefined}/>;
}
