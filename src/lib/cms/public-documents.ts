import {researchGroups,researchLayoutSlug} from "@/lib/research";
import type {ResearchWork} from "./documents";
import { topicKey,topicLabel,type MusicTrack,type DailyNote,type PublicTrack,type PublicTopic } from "@/lib/site-content";
import { cache } from "react";
import { publicClient } from "./public-client";
import { cachedPublic } from "./public-cache";
import { contentCategory,manifestSlug,defaultDocuments,type ContentKind,type Profile } from "./documents";
import { parseDocument } from "./document-validation";
import { videos as localVideos,type Video } from "@/lib/media";
import type { Resource } from "@/lib/resources";
import type { Album,PublicAlbum } from "@/lib/media-library";
type Entry={slug:string;document:NonNullable<ReturnType<typeof parseDocument>>;addedAt:string|null};
/** null means "use the built-in documents": no service configured, or the studio has not taken this kind over yet. */
const loadEntries=cachedPublic("documents",async(kind:ContentKind):Promise<Entry[]|null>=>{
 const client=publicClient();if(!client)return null;
 const {data,error}=await client.from("site_posts").select("slug,body,created_at").eq("category",contentCategory(kind)).eq("status","published");
 if(error)throw Error(error.message);
 if(!data.some(row=>row.slug===manifestSlug(kind)))return null;
 const parsed=(rows:typeof data)=>rows.flatMap(row=>{const document=parseDocument(kind,row.body);return document?[{slug:row.slug as string,document,addedAt:row.slug.includes("-default-")?null:row.created_at as string}]:[];});
 if(kind==="research"&&!data.some(row=>row.slug===researchLayoutSlug)){const rows=[...builtIn(kind),...parsed(data).map(entry=>({...entry,addedAt:data.find(row=>row.slug===entry.slug)?.created_at as string}))];return [...new Map(rows.map(entry=>[entry.slug,entry])).values()].sort((a,b)=>a.document.order-b.document.order);}
 return parsed(data.filter(row=>row.slug!==manifestSlug(kind))).sort((a,b)=>a.document.order-b.document.order);
});
function builtIn(kind:ContentKind):Entry[]{return defaultDocuments(kind,localVideos).map(item=>({slug:item.slug,document:item.document,addedAt:null}));}
export const getPublicDocumentEntries=cache(async(kind:ContentKind):Promise<Entry[]>=>{
 try{return (await loadEntries(kind))??builtIn(kind);}catch{return builtIn(kind);}
});
export async function getPublishedResources(){const [topics,entries]=await Promise.all([getPublicTopics(),getPublicDocumentEntries("resource")]);return entries.map(entry=>({...entry.document.data as Resource,slug:entry.slug,fileUrl:(entry.document.data as Resource).objectPath?`/api/resources/${entry.slug}`:undefined,category:topicLabel((entry.document.data as Resource).category,topics)}));}
export async function getPublishedVideos(){return (await getPublicDocumentEntries("video")).map(entry=>entry.document.data as Video);}
export async function getPublicProfile():Promise<Profile|null>{return (await getPublicDocumentEntries("profile"))[0]?.document.data as Profile??null;}
export async function getPublishedAlbums():Promise<PublicAlbum[]>{return (await getPublicDocumentEntries("album")).map(entry=>({...entry.document.data as Album,slug:entry.slug,order:entry.document.order,fileUrl:(entry.document.data as import("./documents").BoardPiece).objectPath?`/api/resources/${entry.slug}`:undefined}));}

export async function getPublicTopics():Promise<PublicTopic[]>{return (await getPublicDocumentEntries("topic")).map(entry=>({...entry.document.data as PublicTopic,key:topicKey(entry.slug)}));}
export async function getPublishedMusic():Promise<PublicTrack[]>{return (await getPublicDocumentEntries("music")).map(entry=>{const track=entry.document.data as MusicTrack;return {...track,slug:entry.slug,url:track.objectPath?`/api/music/${entry.slug}`:track.src};});}
export async function getReadingList(){return (await getPublicDocumentEntries("reading")).map(entry=>({...entry.document.data as import("./documents").Reading,slug:entry.slug,addedAt:entry.addedAt})).sort((a,b)=>(b.date||"").localeCompare(a.date||""));}
export async function getDailyNotes(){return (await getPublicDocumentEntries("journal")).map(entry=>({...entry.document.data as DailyNote,slug:entry.slug})).sort((a,b)=>b.date.localeCompare(a.date));}

export async function getPublicHome(){return (await getPublicDocumentEntries("home"))[0]?.document.data as import("@/lib/home").HomeContent??(await import("@/lib/home")).defaultHome;}

export async function getPublicResearchGroups(){return researchGroups((await getPublicDocumentEntries("research")).map(entry=>({...entry,document:{...entry.document,data:entry.document.data as ResearchWork}})));}

/** Board pieces that are on show: published, and dated today or earlier (later dates wait for their day). */
export async function getBoardPieces(){const today=new Intl.DateTimeFormat("sv-SE",{timeZone:"Asia/Shanghai"}).format(new Date());return (await getPublicDocumentEntries("board")).map(entry=>({...entry.document.data as import("./documents").BoardPiece,slug:entry.slug,order:entry.document.order,fileUrl:(entry.document.data as import("./documents").BoardPiece).objectPath?`/api/resources/${entry.slug}`:undefined})).filter(piece=>piece.date<=today).sort((a,b)=>b.date.localeCompare(a.date)||a.order-b.order);}

export async function getPublishedLinks(){return (await getPublicDocumentEntries("link")).map(entry=>({...entry.document.data as import("./documents").LinkCard,slug:entry.slug}));}
