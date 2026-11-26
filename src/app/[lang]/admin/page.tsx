import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdmin, AccessError } from "@/lib/cms/admin";
import { AdminStudio } from "@/components/admin/admin-studio";
import { managedCategoryFilter } from "@/lib/cms/documents";
import { readPhotos, photoPreviews } from "@/lib/cms/photo-library";
import type { Post, PictureWithPreview } from "@/lib/cms/types";
export const metadata={title:"内容管理",robots:{index:false,follow:false}};
export const dynamic="force-dynamic";
export default async function Admin({searchParams}:{searchParams:Promise<{tab?:string}>}) {
  let initial:{posts:Post[];photos:PictureWithPreview[]}|undefined;
  try {
    const {client}=await requireAdmin();
    // The studio's first lists come with the page, instead of a second trip from the browser once it loads.
    try{const [posts,photos]=await Promise.all([client.from("site_posts").select("*").not("category","in",managedCategoryFilter()).order("updated_at",{ascending:false}),readPhotos(client).then(rows=>photoPreviews(client,rows))]);if(!posts.error)initial={posts:posts.data as Post[],photos};}catch{/* The studio fetches them itself and shows any error. */}
  }
  catch(error) {
    if(error instanceof AccessError && error.status===401) redirect("/sign-in");
    return <section className="signin-page"><p className="eyebrow">Private desk</p><h1>{error instanceof AccessError && error.status===403 ? "这里是私人书桌。" : "书桌正在准备。"}</h1><p>{error instanceof AccessError ? error.message : "暂时无法连接，请稍后重试。"}</p><Link href="/account" className="text-link">返回我的空间</Link></section>;
  }
  const {tab}=await searchParams;
  return <AdminStudio initialTab={typeof tab==="string"?tab:undefined} initial={initial}/>;
}
