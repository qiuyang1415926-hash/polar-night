import { ELAINA_CATEGORY } from "@/lib/elaina";
import { getPublicTopics } from "./public-documents";
import { topicLabel } from "@/lib/site-content";
import {readExamplePhotos} from './example-photo-store';
import {readExampleArticles} from './example-article-store';
import { managedCategoryFilter, isManagedCategory } from "./documents";
import { cache } from "react";
import { publicClient } from "./public-client";
import { cachedPublic } from "./public-cache";
import { articles as localArticles, type Article } from "@/lib/articles";
import { photos as localPhotos, type Photo } from "@/lib/media";
import {readPhotos} from "./photo-library";
import type { Post } from "./types";
export { publicClient };
export function toArticle(post: Post): Article {
  const count = (post.body.match(/[\u3400-\u9fff]/g)??[]).length/300+(post.body.match(/[A-Za-zÀ-ÿ]+/g)??[]).length/200;
  return {addedAt:(post as Post&{created_at?:string}).created_at??null,section:post.category===ELAINA_CATEGORY?"elaina":"writing",slug:post.slug,title:post.title,excerpt:post.excerpt,category:post.category,body:post.body,date:post.published_on.replaceAll("-","."),readingTime:`${Math.max(1,Math.ceil(count))} 分钟`,example:false};
}
const loadArticles = cachedPublic("articles", async (): Promise<Article[]|null> => {
  const client=publicClient();
  if(!client) return null;
  const [{data,error},topics,examples]=await Promise.all([client.from("site_posts").select("id,slug,title,excerpt,category,body,published_on,status,updated_at,created_at").eq("status","published").not("category","in",managedCategoryFilter()).order("published_on",{ascending:false}),getPublicTopics(),readExampleArticles(client)]);
  if(error) throw Error(error.message);
  const cloud=(data as Post[]).filter(post=>!isManagedCategory(post.category)).map(post=>({...toArticle(post),category:topicLabel(post.category,topics)}));
  return [...cloud,...examples.filter(article=>article.status==='published'&&!cloud.some(post=>post.slug===article.slug))].sort((a,b)=>b.date.localeCompare(a.date));
});
export const getPublishedArticles = cache(async (): Promise<Article[]> => {
  try { return (await loadArticles()) ?? localArticles; } catch { return []; }
});
const loadPhotos = cachedPublic("photos", async (): Promise<Photo[]|null> => {
  const client=publicClient();
  if(!client) return null;
  const [pictures,examples]=await Promise.all([readPhotos(client,true),readExamplePhotos(client)]);
  const cloud: Photo[]=pictures.map(photo=>({src:`/api/media/${photo.id}`,title:photo.title,english:photo.english,alt:photo.alt,note:photo.note,example:false}));
  return [...cloud,...examples.filter(item=>item.status==='published').map(item=>({src:item.src,title:item.title,english:item.english??'',alt:item.alt,note:item.note,source:item.source,example:item.example}))];
});
export const getPublishedPhotos = cache(async (): Promise<Photo[]> => {
  try { return (await loadPhotos()) ?? localPhotos; } catch { return []; }
});
