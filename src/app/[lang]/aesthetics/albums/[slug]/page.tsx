import { LinkedText } from "@/components/linked-text";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedAlbums } from "@/lib/cms/public-documents";
import { getPublicMedia } from "@/lib/cms/public-media";
import { resolveAlbumItems } from "@/lib/media-library";
import { MediaGrid } from "@/components/media/media-grid";
import {getTranslator} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:Promise<{slug:string;lang:string}>}){const {slug}=await params;const [{t},albums]=await Promise.all([getTranslator(params),getPublishedAlbums()]);const album=albums.find(album=>album.slug===slug);return {title:album?.title??t("相册未找到","Album not found"),description:album?.description};}
export default async function AlbumPage({params}:{params:Promise<{slug:string;lang:string}>}){
 const {slug}=await params;const [albums,media,{t}]=await Promise.all([getPublishedAlbums(),getPublicMedia(),getTranslator(params)]);const album=albums.find(album=>album.slug===slug);if(!album)notFound();const items=resolveAlbumItems(album,media);
 return <><header className="album-page-intro"><Link href="/aesthetics#collections" className="text-link">{t("← 返回相册集","← All albums")}</Link><p className="eyebrow">Aesthetics / a collection of moments</p><h1>{album.title}</h1>{album.description&&<p className="album-description"><LinkedText text={album.description}/></p>}</header><div className="collection-label"><span>{t(`${items.length} 项影像 · 相册编排顺序`,`${items.length} item${items.length===1?"":"s"} · in album order`)}</span><span>{t("点开画面，读它的故事","Open a picture to read its story")}</span></div><MediaGrid items={items}/><div className="album-page-end"><Link href="/aesthetics" className="text-link">{t("继续翻阅其他相册 ↗","More albums ↗")}</Link></div></>;
}

/** Built on first visit, then kept at the edge like every other page (empty list: none are built ahead). */
export const dynamicParams = true;
export function generateStaticParams() { return []; }
