import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { MediaLibrary } from "@/components/media/media-library";
import { getPublishedAlbums } from "@/lib/cms/public-documents";
import { getPublicMedia } from "@/lib/cms/public-media";
export const dynamic="force-dynamic";
export const metadata={title:"观看的方式"};
export default async function Aesthetics({searchParams}:{searchParams:Promise<{view?:string;item?:string}>}){
 const query=await searchParams;
 const [items,albums]=await Promise.all([getPublicMedia(),getPublishedAlbums()]);
 return <><PageIntro number="02" english="AESTHETICS" title="观看的方式" description="Photographs and films, gathered into quiet constellations."/><MediaLibrary key={query.item??"library"} items={items} albums={albums} initialView={query.view==="all"||(!query.view&&!albums.length)?"all":"albums"} initialItem={query.item??null}/><section className="section-block"><Link className="elaina-entrance" href="/aesthetics/elaina"><div><span className="eyebrow">A little world within</span><h2>elaina&apos;s <em>space</em></h2><p>收藏喜欢的动漫与角色，写下故事留在心里的回声。</p></div><span className="elaina-entrance-link">走进这个小世界 <span aria-hidden="true">↗</span></span></Link></section></>;
}
