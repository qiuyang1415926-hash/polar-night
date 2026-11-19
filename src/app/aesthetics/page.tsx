import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { MediaLibrary } from "@/components/media/media-library";
import { getPublishedAlbums } from "@/lib/cms/public-documents";
import { getPublicMedia } from "@/lib/cms/public-media";
import { getTranslator } from "@/lib/i18n-server";
export const dynamic="force-dynamic";
export async function generateMetadata(){const {t}=await getTranslator();return {title:t("观看的方式","Ways of Seeing")};}
export default async function Aesthetics({searchParams}:{searchParams:Promise<{view?:string;item?:string}>}){
 const query=await searchParams;
 const [items,albums,{t}]=await Promise.all([getPublicMedia(),getPublishedAlbums(),getTranslator()]);
 return <><PageIntro number="02" english="AESTHETICS" title={t("观看的方式","Ways of seeing")} description="Photographs and films, gathered into quiet constellations."/><MediaLibrary key={query.item??"library"} items={items} albums={albums} initialView={query.view==="all"||(!query.view&&!albums.length)?"all":"albums"} initialItem={query.item??null}/><section className="section-block"><Link className="elaina-entrance" href="/aesthetics/elaina"><div><span className="eyebrow">A little world within</span><h2>elaina&apos;s <em>space</em></h2><p>{t("收藏喜欢的动漫与角色，写下故事留在心里的回声。","Favourite anime and characters, and the echoes their stories leave behind.")}</p></div><span className="elaina-entrance-link">{t("走进这个小世界","Step into this little world")} <span aria-hidden="true">↗</span></span></Link></section></>;
}
