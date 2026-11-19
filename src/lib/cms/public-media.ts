import { cache } from "react";
import { publicClient } from "./public-client";
import { cachedPublic } from "./public-cache";
import { getPublicDocumentEntries } from "./public-documents";
import { localPhotoItems,photoItem,videoItem } from "./media-catalog";
import {readExamplePhotos} from './example-photo-store';
import {readPhotos} from "./photo-library";
import type { Video } from "@/lib/media";
import type { LibraryItem } from "@/lib/media-library";
const loadPhotos=cachedPublic("media-photos",async():Promise<{photos:LibraryItem[];examples:LibraryItem[]}|null>=>{
 const client=publicClient();if(!client)return null;
 const [result,managedExamples]=await Promise.all([readPhotos(client,true),readExamplePhotos(client)]);
 return {photos:result.map(photoItem),examples:managedExamples.filter(item=>item.status==='published')};
});
export const getPublicMedia=cache(async():Promise<LibraryItem[]>=>{
 const photos=async()=>{try{return (await loadPhotos())??{photos:[],examples:localPhotoItems()};}catch{/* Do not resurrect removed examples while the service is unavailable. */return {photos:[],examples:[]};}};
 const [entries,library]=await Promise.all([getPublicDocumentEntries("video"),photos()]);
 const videos=entries.map(entry=>videoItem(entry.document.data as Video,entry.slug,entry.addedAt));
 return [...library.photos,...library.examples,...videos];
});
