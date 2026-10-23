import Link from "next/link";
import { SpaceIdentity } from "@/components/space-identity";
import { getPublicProfile } from "@/lib/cms/public-documents";
export const dynamic="force-dynamic";
export const metadata={title:"关于这个空间",description:"在文字、影像与好奇心之间，认识这个空间与它的主人。"};
export default async function About(){const profile=await getPublicProfile();return <><div className="about-back"><Link className="text-link" href="/">← 返回首页</Link></div>{profile?<SpaceIdentity profile={profile}/>:<section className="signin-page"><p className="eyebrow">About this space</p><h1>介绍正在慢慢整理。</h1><p>先从这里的文字与影像，认识这个空间。</p><Link href="/aesthetics" className="text-link">看看影像 ↗</Link></section>}</>;}
