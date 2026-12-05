import {publicClient} from '@/lib/cms/public-client';
import {validId} from '@/lib/cms/validation';
import {communityFile,missing} from '@/lib/community/image-response';
import {photoKey} from '@/lib/food';

/** A visible spot's photo by position (0, 1, …) or its small cover ("thumb"). The ?v= key in the address changes with the file. */
export async function GET(request:Request,{params}:{params:Promise<{id:string;n:string}>}){
 const {id,n}=await params;if(!validId(id)||!/^(thumb|[0-5])$/.test(n))return missing();
 const client=publicClient();if(!client)return missing();
 const {data}=await client.from('site_food_spots').select('images,thumb').eq('id',id).eq('status','visible').maybeSingle();
 const path=n==='thumb'?data?.thumb:data?.images?.[Number(n)];
 // An address whose key no longer matches (the photos changed since) is not answered with a different photo.
 return path&&photoKey(path)===new URL(request.url).searchParams.get('v')?communityFile(path):missing();
}
