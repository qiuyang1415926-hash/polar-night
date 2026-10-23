import {createClient} from "@/lib/supabase/server";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { validId } from "@/lib/cms/validation";
import {downloadImageKit} from "@/lib/cms/imagekit";
export async function GET(_request: Request,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;const config=getSupabaseConfig();
  if(!config || !validId(id)) return new Response(null,{status:404});
  const client=await createClient();if(!client)return new Response(null,{status:404});
  const {data}=await client.from("site_photos").select("object_path").eq("id",id).eq("status","published").maybeSingle();
  if(!data) return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
  if(data.object_path.startsWith("imagekit:")){
    try{const file=await downloadImageKit(data.object_path);return new Response(file.body,{headers:{"Content-Type":file.headers.get("content-type")??"image/webp","X-Content-Type-Options":"nosniff","Cache-Control":"no-store"}});}catch{return new Response(null,{status:503,headers:{"Cache-Control":"no-store"}});}
  }
  const file=await client.storage.from("site-media").download(data.object_path);
  if(file.error) return new Response(null,{status:404,headers:{"Cache-Control":"no-store"}});
  return new Response(file.data,{headers:{"Content-Type":file.data.type,"X-Content-Type-Options":"nosniff","Cache-Control":"no-store"}});
}
