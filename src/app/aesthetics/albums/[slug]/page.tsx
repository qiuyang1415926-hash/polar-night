import { LinkedText } from "@/components/linked-text";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedAlbums } from "@/lib/cms/public-documents";
import { getPublicMedia } from "@/lib/cms/public-media";
import { resolveAlbumItems } from "@/lib/media-library";
import { MediaGrid } from "@/components/media/media-grid";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const album=(await getPublishedAlbums()).find(album=>album.slug===slug);return {title:album?.title??"相册未找到",description:album?.description};}
export default async function AlbumPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const [albums,media]=await Promise.all([getPublishedAlbums(),getPublicMedia()]);const album=albums.find(album=>album.slug===slug);if(!album)notFound();const items=resolveAlbumItems(album,media);
 return <><header className="album-page-intro"><Link href="/aesthetics#collections" className="text-link">← 返回相册集</Link><p className="eyebrow">Aesthetics / a collection of moments</p><h1>{album.title}</h1>{album.description&&<p className="album-description"><LinkedText text={album.description}/></p>}</header><div className="collection-label"><span>{items.length} 项影像 · 相册编排顺序</span><span>点开画面，读它的故事</span></div><MediaGrid items={items}/><div className="album-page-end"><Link href="/aesthetics" className="text-link">继续翻阅其他相册 ↗</Link></div></>;
}
