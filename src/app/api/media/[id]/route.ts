import {publicClient} from "@/lib/cms/public-client";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { validId } from "@/lib/cms/validation";
import {downloadImageKit} from "@/lib/cms/imagekit";
import {thumbnailWidth} from "@/lib/imagekit-reference";
// Published photos are cached by the browser and Vercel's CDN for an hour, so returning to a page
// never re-downloads them. A withdrawn photo can stay reachable at its old URL for up to that hour.
const PUBLISHED="public, max-age=3600, s-maxage=3600, stale-while-revalidate=86400";
// ?w=480 or ?w=960 asks for a resized copy for grids; storage that cannot resize serves the display copy.
export async function GET(request: Request,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;const config=getSupabaseConfig();
  if(!config || !validId(id)) return new Response(null,{status:404});
  const client=publicClient();if(!client)return new Response(null,{status:404});
  const {data}=await client.from("site_photos").select("object_path").eq("id",id).eq("status","published").maybeSingle();
  if(!data) return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
  if(data.object_path.startsWith("imagekit:")){
    try{const file=await downloadImageKit(data.object_path,thumbnailWidth(new URL(request.url).searchParams.get("w"))??undefined);return new Response(file.body,{headers:{"Content-Type":file.headers.get("content-type")??"image/webp","X-Content-Type-Options":"nosniff","Cache-Control":PUBLISHED}});}catch{return new Response(null,{status:503,headers:{"Cache-Control":"no-store"}});}
  }
  const file=await client.storage.from("site-media").download(data.object_path);
  if(file.error) return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
  return new Response(file.data,{headers:{"Content-Type":file.data.type,"X-Content-Type-Options":"nosniff","Cache-Control":PUBLISHED}});
}
