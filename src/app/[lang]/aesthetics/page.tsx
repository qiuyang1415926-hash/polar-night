import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { Suspense } from "react";
import { MediaLibrary } from "@/components/media/media-library";
import { MediaLibraryFromUrl } from "@/components/media/media-library-from-url";
import { getPublishedAlbums } from "@/lib/cms/public-documents";
import { getPublicMedia } from "@/lib/cms/public-media";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t("观看的方式","Ways of Seeing")};}
export default async function Aesthetics({params}:{params:LangParams}){
 const [items,albums,{t}]=await Promise.all([getPublicMedia(),getPublishedAlbums(),getTranslator(params)]);
 return <><PageIntro number="02" english="AESTHETICS" title={t("观看的方式","Ways of seeing")} description="Photographs and films, gathered into quiet constellations."/><Suspense fallback={<MediaLibrary items={items} albums={albums} initialView={albums.length?"albums":"all"}/>}><MediaLibraryFromUrl items={items} albums={albums}/></Suspense><section className="section-block"><Link className="elaina-entrance" href="/aesthetics/elaina"><div><span className="eyebrow">A little world within</span><h2>elaina&apos;s <em>space</em></h2><p>{t("收藏喜欢的动漫与角色，写下故事留在心里的回声。","Favourite anime and characters, and the echoes their stories leave behind.")}</p></div><span className="elaina-entrance-link">{t("走进这个小世界","Step into this little world")} <span aria-hidden="true">↗</span></span></Link></section></>;
}
