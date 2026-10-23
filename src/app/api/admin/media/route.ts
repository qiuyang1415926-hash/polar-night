import { requireAdmin } from "@/lib/cms/admin";
import { json,fail } from "@/lib/cms/http";
import { readContent } from "@/lib/cms/document-store";
import { photoItem,adminVideoItems } from "@/lib/cms/media-catalog";
import {readExamplePhotos} from '@/lib/cms/example-photo-store';
import {readPhotos,photoPreviews} from "@/lib/cms/photo-library";
export async function GET(){try{
 const {client}=await requireAdmin();
 const [photos,videos,examples]=await Promise.all([readPhotos(client),readContent(client,"video"),readExamplePhotos(client)]);
 const rows=await photoPreviews(client,photos);
 return json({items:[...rows.map(row=>photoItem(row)),...examples,...adminVideoItems(videos.entries,videos.initialized)]});
}catch(error){return fail(error);}}
