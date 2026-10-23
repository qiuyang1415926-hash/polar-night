import type {SupabaseClient} from '@supabase/supabase-js';
import {localPhotoItems} from './media-catalog';
import {applyExamplePhotoStates,examplePhotoCategory} from './example-photos';
import {databaseError} from './http';

export async function readExamplePhotos(client:SupabaseClient){
 const {data,error}=await client.from('site_posts').select('slug,body').eq('category',examplePhotoCategory).eq('status','published');
 if(error)databaseError(error.code);
 return applyExamplePhotoStates(localPhotoItems(),data);
}
