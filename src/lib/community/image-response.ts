import {publicClient} from '@/lib/cms/public-client';
/**
 * Every community file has a unique random name and is never overwritten, so its bytes never change:
 * the browser and Vercel's edge keep it, and repeat views skip the server and storage entirely.
 * The cost: a hidden photo can stay reachable at its old address for up to a day at the edge.
 */
export const IMMUTABLE='public, max-age=31536000, s-maxage=86400, stale-while-revalidate=604800, immutable';
export const missing=()=>new Response(null,{status:404,headers:{'Cache-Control':'no-store'}});
export async function communityFile(path:string,cacheControl=IMMUTABLE){
 const client=publicClient();if(!client)return missing();
 const file=await client.storage.from('site-community').download(path);if(file.error)return missing();
 return new Response(file.data,{headers:{'Content-Type':file.data.type,'Cache-Control':cacheControl,'X-Content-Type-Options':'nosniff'}});
}
