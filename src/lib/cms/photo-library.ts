import type {SupabaseClient} from "@supabase/supabase-js";
import type {Picture,PictureWithPreview} from "./types";
import {readPages} from "./read-pages";
type PhotoRow=Picture&{created_at:string};
export function readPhotos(client:SupabaseClient,publishedOnly=false):Promise<PhotoRow[]>{
 return readPages<PhotoRow>((from,to)=>{
  let query=client.from("site_photos").select("*");
  if(publishedOnly)query=query.eq("status","published");
  return query.order("sort_order").order("created_at",{ascending:false}).order("id").range(from,to);
 });
}
export async function photoPreviews(client:SupabaseClient,rows:PhotoRow[]):Promise<(PhotoRow&PictureWithPreview)[]>{
 const previews=new Map<string,string>();
 for(let from=0;from<rows.length;from+=200){
  const batch=rows.slice(from,from+200);
  const {data,error}=await client.storage.from("site-media").createSignedUrls(batch.map(row=>row.object_path),3600);
  if(error||!data)throw Error("照片预览暂时无法读取，请重试。");
  data.forEach((item,i)=>previews.set(batch[i].id,item.signedUrl??""));
 }
 return rows.map(row=>({...row,preview_url:previews.get(row.id)??""}));
}
