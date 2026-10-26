import {researchGroups,researchLayoutSlug} from "@/lib/research";
import type {ResearchWork} from "./documents";
import { topicKey,topicLabel,type MusicTrack,type DailyNote,type PublicTrack,type PublicTopic } from "@/lib/site-content";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { contentCategory,manifestSlug,defaultDocuments,type ContentKind,type Profile } from "./documents";
import { parseDocument } from "./document-validation";
import { videos as localVideos,type Video } from "@/lib/media";
import type { Resource } from "@/lib/resources";
import type { Album,PublicAlbum } from "@/lib/media-library";
export const getPublicDocumentEntries=cache(async(kind:ContentKind)=>{
 const fallback=()=>defaultDocuments(kind,localVideos).map(item=>({slug:item.slug,document:item.document,addedAt:null as string|null}));
 const client=await createClient();if(!client)return fallback();
 try{
  const {data,error}=await client.from("site_posts").select("slug,body,created_at").eq("category",contentCategory(kind)).eq("status","published");
  if(error||!data.some(row=>row.slug===manifestSlug(kind)))return fallback();
  const rows=kind==="research"&&!data.some(row=>row.slug===researchLayoutSlug)?[...fallback(),...data.flatMap(row=>{const document=parseDocument(kind,row.body);return document?[{slug:row.slug,document,addedAt:row.created_at as string}]:[];})]:null;
  if(rows)return [...new Map(rows.map(entry=>[entry.slug,entry])).values()].sort((a,b)=>a.document.order-b.document.order);
  return data.filter(row=>row.slug!==manifestSlug(kind)).flatMap(row=>{const document=parseDocument(kind,row.body);return document?[{slug:row.slug,document,addedAt:row.slug.includes("-default-")?null:row.created_at as string}]:[];}).sort((a,b)=>a.document.order-b.document.order);
 }catch{return fallback();}
});
export async function getPublishedResources(){const [topics,entries]=await Promise.all([getPublicTopics(),getPublicDocumentEntries("resource")]);return entries.map(entry=>({...entry.document.data as Resource,slug:entry.slug,fileUrl:(entry.document.data as Resource).objectPath?`/api/resources/${entry.slug}`:undefined,category:topicLabel((entry.document.data as Resource).category,topics)}));}
export async function getPublishedVideos(){return (await getPublicDocumentEntries("video")).map(entry=>entry.document.data as Video);}
export async function getPublicProfile():Promise<Profile|null>{return (await getPublicDocumentEntries("profile"))[0]?.document.data as Profile??null;}
export async function getPublishedAlbums():Promise<PublicAlbum[]>{return (await getPublicDocumentEntries("album")).map(entry=>({...entry.document.data as Album,slug:entry.slug,order:entry.document.order}));}

export async function getPublicTopics():Promise<PublicTopic[]>{return (await getPublicDocumentEntries("topic")).map(entry=>({...entry.document.data as PublicTopic,key:topicKey(entry.slug)}));}
export async function getPublishedMusic():Promise<PublicTrack[]>{return (await getPublicDocumentEntries("music")).map(entry=>{const track=entry.document.data as MusicTrack;return {...track,slug:entry.slug,url:track.objectPath?`/api/music/${entry.slug}`:track.src};});}
export async function getDailyNotes(){return (await getPublicDocumentEntries("journal")).map(entry=>({...entry.document.data as DailyNote,slug:entry.slug})).sort((a,b)=>b.date.localeCompare(a.date));}

export async function getPublicHome(){return (await getPublicDocumentEntries("home"))[0]?.document.data as import("@/lib/home").HomeContent??(await import("@/lib/home")).defaultHome;}

export async function getPublicResearchGroups(){return researchGroups((await getPublicDocumentEntries("research")).map(entry=>({...entry,document:{...entry.document,data:entry.document.data as ResearchWork}})));}
