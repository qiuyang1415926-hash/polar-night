import {researchLayoutSlug,researchSection} from "@/lib/research";
import type { SupabaseClient } from "@supabase/supabase-js";
import { contentCategory, manifestSlug, defaultDocuments, type ContentKind, type ContentEntry, type DocumentBody, type ResearchWork } from "./documents";
import {InputError} from "./validation";
import { parseDocument } from "./document-validation";
import type { Post } from "./types";
import { videos } from "@/lib/media";
import { databaseError } from "./http";
import {documentRow} from "./document-payload";
export {documentRow} from "./document-payload";
export function toContentEntry(kind:ContentKind,row:Post):ContentEntry|null {
 const document=parseDocument(kind,row.body);
 return document?{id:row.id,title:row.title,status:row.status,updated_at:row.updated_at,slug:row.slug,created_at:(row as Post & {created_at?:string}).created_at,document}:null;
}
export async function readContent(client:SupabaseClient,kind:ContentKind){
 const {data,error}=await client.from("site_posts").select("*").eq("category",contentCategory(kind));
 if(error)databaseError(error.code);
 const rows=data as Post[];
 return {initialized:rows.some(row=>row.slug===manifestSlug(kind))&&(kind!=="research"||rows.some(row=>row.slug===researchLayoutSlug)),entries:rows.filter(row=>row.slug!==manifestSlug(kind)).map(row=>toContentEntry(kind,row)).filter((entry):entry is ContentEntry=>entry!==null).sort((a,b)=>a.document.order-b.document.order||a.id.localeCompare(b.id))};
}
export async function initializeContent(client:SupabaseClient,kind:ContentKind){
 const current=await readContent(client,kind);if(current.initialized)return current;
 // Each known default has a stable slug; retries do not replace edits or duplicate entries.
 const seeds=defaultDocuments(kind,videos);
 if(kind==="home"){const old=await readContent(client,"profile");const profile=old.entries.find(entry=>entry.status==="published")?.document.data;if(profile&&"heroImage" in profile){for(const seed of seeds)seed.document.data={...seed.document.data,heroImage:profile.heroImage||"/images/mountain.jpg",heroAlt:profile.heroAlt||"山与湖",heroCaption:profile.heroCaption||"A moment of stillness"} as typeof seed.document.data;}}
 const defaults=seeds.map(({slug,document})=>({...documentRow(document),slug,status:"published"}));
 if(defaults.length){const seeded=await client.from("site_posts").upsert(defaults,{onConflict:"slug",ignoreDuplicates:true});if(seeded.error)databaseError(seeded.error.code);}
 if(kind==="research"){const layout=await client.from("site_posts").upsert({slug:researchLayoutSlug,title:"趣味栏目配置",excerpt:"Managed sections and works",category:contentCategory(kind),body:JSON.stringify({version:1,kind,layoutVersion:1}),status:"published"},{onConflict:"slug",ignoreDuplicates:true});if(layout.error)databaseError(layout.error.code);}
 const marker=await client.from("site_posts").upsert({slug:manifestSlug(kind),title:`${kind} collection`,excerpt:"Content collection initialized",category:contentCategory(kind),body:JSON.stringify({version:1,kind,initialized:true}),status:"published"},{onConflict:"slug",ignoreDuplicates:true});if(marker.error)databaseError(marker.error.code);
 return readContent(client,kind);
}

export async function checkResearchSection(client:SupabaseClient,document:DocumentBody,status:string){
 if(document.kind!=="research"||status!=="published"||!("mode" in document.data)||document.data.mode==="section")return;
 const {data,error}=await client.from('site_posts').select('body,status').eq('slug',researchSection(document.data as ResearchWork)).eq('category',contentCategory('research')).maybeSingle();
 if(error)databaseError(error.code);
 if(!data||data.status!=="published"||(parseDocument('research',data.body)?.data as ResearchWork)?.mode!=="section")throw new InputError('请先发布所属趣味栏目，或选择另一个已发布栏目。');
}
