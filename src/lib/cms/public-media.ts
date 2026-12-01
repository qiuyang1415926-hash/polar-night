import { cache } from "react";
import { publicClient } from "./public-client";
import { cachedPublic } from "./public-cache";
import { getPublicDocumentEntries } from "./public-documents";
import { forVisitors,localPhotoItems,photoItem,videoItem } from "./media-catalog";
import {readExamplePhotos} from './example-photo-store';
import {readPhotos} from "./photo-library";
import type { Video } from "@/lib/media";
import type { LibraryItem } from "@/lib/media-library";
const loadPhotos=cachedPublic("media-photos",async():Promise<{photos:LibraryItem[];examples:LibraryItem[]}|null>=>{
 const client=publicClient();if(!client)return null;
 const [result,managedExamples]=await Promise.all([readPhotos(client,true),readExamplePhotos(client)]);
 return {photos:result.map(row=>forVisitors(photoItem(row))),examples:managedExamples.filter(item=>item.status==='published')};
});
export const getPublicMedia=cache(async():Promise<LibraryItem[]>=>{
 const photos=async()=>{try{return (await loadPhotos())??{photos:[],examples:localPhotoItems()};}catch{/* Do not resurrect removed examples while the service is unavailable. */return {photos:[],examples:[]};}};
 const [entries,library]=await Promise.all([getPublicDocumentEntries("video"),photos()]);
 const videos=entries.map(entry=>videoItem(entry.document.data as Video,entry.slug,entry.addedAt));
 return [...library.photos,...library.examples,...videos];
});

/** Draft photos that a published album lists: shown inside that album, never in "全部影像". The database
 *  only lets visitors read drafts some published album includes (see 20261202_album_draft_photos.sql). */
const loadAlbumDrafts=cachedPublic("media-album-drafts",async():Promise<LibraryItem[]>=>{
 const client=publicClient();if(!client)return [];
 const {data,error}=await client.from("site_photos").select("*").eq("status","draft").limit(5000);
 if(error)throw Error(error.message);
 return (data??[]).map(row=>forVisitors(photoItem(row)));
});
/** Everything an album may show: the public library plus its album-only drafts. */
export const getAlbumMedia=cache(async():Promise<LibraryItem[]>=>{
 const [items,drafts]=await Promise.all([getPublicMedia(),loadAlbumDrafts().catch(()=>[] as LibraryItem[])]);
 return [...items,...drafts];
});
