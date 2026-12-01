import {publicClient} from "@/lib/cms/public-client";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { validId } from "@/lib/cms/validation";
import {downloadImageKit} from "@/lib/cms/imagekit";
import {thumbnailWidth} from "@/lib/imagekit-reference";
import {cachedPublic} from "@/lib/cms/public-cache";
/** Where a published photo lives (or a draft one that a published album shows: the database only lets visitors see those). Cached with the rest of the published content, so a photo the edge has not seen yet skips one database round trip. */
const publishedPhoto=cachedPublic("photo-path",async(id:string)=>{const client=publicClient();if(!client)return null;const {data,error}=await client.from("site_photos").select("object_path").eq("id",id).in("status",["published","draft"]).maybeSingle();if(error)throw Error(error.message);return data as {object_path:string}|null;});
// A photo's bytes never change under its id, so the browser and Vercel's CDN keep published photos
// for a day and the CDN may serve a stale copy while it refreshes in the background: repeat visits
// and other visitors get them straight from the edge instead of waiting on storage. The cost: a
// withdrawn photo can stay reachable at its old URL for up to a day.
const PUBLISHED="public, max-age=86400, s-maxage=86400, stale-while-revalidate=604800";
// ?w=480 or ?w=960 asks for a resized copy for grids; storage that cannot resize serves the display copy.
export async function GET(request: Request,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;const config=getSupabaseConfig();
  // ?download=1: the same photo, but the browser saves it instead of showing it.
  const save=new URL(request.url).searchParams.get("download")==="1";const attach=(type:string):Record<string,string>=>save?{"Content-Disposition":`attachment; filename="photo-${id}.${type.includes("png")?"png":type.includes("jpeg")?"jpg":"webp"}"`}:{};
  if(!config || !validId(id)) return new Response(null,{status:404});
  const client=publicClient();if(!client)return new Response(null,{status:404});
  let data:{object_path:string}|null;
  try{data=await publishedPhoto(id);}catch{return new Response(null,{status:503,headers:{"Cache-Control":"no-store"}});}
  if(!data) return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
  if(data.object_path.startsWith("imagekit:")){
    try{const file=await downloadImageKit(data.object_path,save?undefined:thumbnailWidth(new URL(request.url).searchParams.get("w"))??undefined);const type=file.headers.get("content-type")??"image/webp";return new Response(file.body,{headers:{...attach(type),"Content-Type":type,"X-Content-Type-Options":"nosniff","Cache-Control":PUBLISHED}});}catch{return new Response(null,{status:503,headers:{"Cache-Control":"no-store"}});}
  }
  const file=await client.storage.from("site-media").download(data.object_path);
  if(file.error) return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
  return new Response(file.data,{headers:{...attach(file.data.type),"Content-Type":file.data.type,"X-Content-Type-Options":"nosniff","Cache-Control":PUBLISHED}});
}
