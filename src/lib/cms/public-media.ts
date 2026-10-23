import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getPublicDocumentEntries } from "./public-documents";
import { localPhotoItems,photoItem,videoItem } from "./media-catalog";
import {readExamplePhotos} from './example-photo-store';
import {readPhotos} from "./photo-library";
import type { Video } from "@/lib/media";
import type { LibraryItem } from "@/lib/media-library";
export const getPublicMedia=cache(async():Promise<LibraryItem[]>=>{
 const client=await createClient();
 const loadPhotos=async()=>{
  let photos:LibraryItem[]=[],examples=client?[]:localPhotoItems();
  if(client){try{const [result,managedExamples]=await Promise.all([readPhotos(client,true),readExamplePhotos(client)]);photos=result.map(photoItem);examples=managedExamples.filter(item=>item.status==='published');}catch{/* Do not resurrect removed examples while the service is unavailable. */}}
  return {photos,examples};
 };
 const [entries,{photos,examples}]=await Promise.all([getPublicDocumentEntries("video"),loadPhotos()]);
 const videos=entries.map(entry=>videoItem(entry.document.data as Video,entry.slug,entry.addedAt));
 return [...photos,...examples,...videos];
});
