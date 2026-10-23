import { requireAdmin,AccessError } from "@/lib/cms/admin";
import { json,fail,databaseError } from "@/lib/cms/http";
import { readContent } from "@/lib/cms/document-store";
import { photoItem,adminVideoItems } from "@/lib/cms/media-catalog";
import {readExamplePhotos} from '@/lib/cms/example-photo-store';
import type { Picture } from "@/lib/cms/types";
export async function GET(){try{
 const {client}=await requireAdmin();
 const [photos,videos,examples]=await Promise.all([client.from("site_photos").select("*").order("created_at",{ascending:false}),readContent(client,"video"),readExamplePhotos(client)]);
 if(photos.error)databaseError(photos.error.code);
 const rows=photos.data as (Picture&{created_at:string})[];
 const signed=rows.length?await client.storage.from("site-media").createSignedUrls(rows.map(row=>row.object_path),3600):null;
 if(signed?.error)throw new AccessError(503,"照片预览暂时无法加载。");
 return json({items:[...rows.map((row,i)=>photoItem({...row,preview_url:signed?.data?.[i]?.signedUrl??undefined})),...examples,...adminVideoItems(videos.entries,videos.initialized)]});
}catch(error){return fail(error);}}
