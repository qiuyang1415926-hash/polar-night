import type {NextRequest} from 'next/server';
import {AccessError,requireAdmin} from '@/lib/cms/admin';
import {checkOrigin,fail,json} from '@/lib/cms/http';
import {validId} from '@/lib/cms/validation';
import {OWNER_PHOTOS,foodInput} from '@/lib/food';
import {BODY_LIMIT,FOOD_FIELDS,changingFood,foodError,ownerRow,readSpotForm,removeFoodPhotos,toSpot,uploadFoodPhotos,type FoodRow} from '@/lib/food-server';

type Context={params:Promise<{id:string}>};
async function current(client:Awaited<ReturnType<typeof requireAdmin>>['client'],id:string){
 const {data,error}=await client.from('site_food_spots').select('id,author_id,images,thumb').eq('id',id).maybeSingle();
 if(error)foodError(error);if(!data)throw new AccessError(404,'这家店不在星球上了。');
 return data as {id:string;author_id:string|null;images:string[];thumb:string|null};
}

/**
 * The blogger only. JSON {status} hides or restores a spot (anyone's). A form edits one of the blogger's
 * own spots: `spot` holds the fields, `keep` the indexes of the photos to keep in their new order, then
 * new photos and, when the cover changed, a new small cover.
 */
async function handlePATCH(request:NextRequest,{params}:Context){try{
 checkOrigin(request);const {client}=await requireAdmin();const {id}=await params;if(!validId(id))throw new AccessError(404,'这家店不在星球上了。');
 if(Number(request.headers.get('content-length'))>BODY_LIMIT)throw new AccessError(413,'照片加起来太大了，请少选一两张。');
 if(request.headers.get('content-type')?.includes('application/json')){
  const raw=await request.json() as {status?:unknown};
  if(raw.status!=='visible'&&raw.status!=='hidden')throw new AccessError(400,'状态不正确。');
  const {data,error}=await client.from('site_food_spots').update({status:raw.status}).eq('id',id).select(FOOD_FIELDS).maybeSingle();
  if(error)foodError(error);if(!data)throw new AccessError(404,'这家店不在星球上了。');
  return json({spot:toSpot(data as unknown as FoodRow)});
 }
 const spot=await current(client,id);
 if(!spot.author_id)throw new AccessError(403,'旅人添加的店只能取下或删除。');
 const form=await request.formData(),{raw,photos,thumb}=readSpotForm(form);
 let input;try{input=foodInput(raw,true);}catch(error){throw new AccessError(400,(error as Error).message);}
 let keep:number[];try{keep=JSON.parse(String(form.get('keep')??'[]'));}catch{throw new AccessError(400,'提交内容格式不正确。');}
 if(!Array.isArray(keep)||keep.some(index=>!Number.isInteger(index)||index<0||index>=spot.images.length)||new Set(keep).size!==keep.length)throw new AccessError(400,'照片已经变了，请刷新后再改。');
 if(keep.length+photos.length>OWNER_PHOTOS)throw new AccessError(400,`每家店最多 ${OWNER_PHOTOS} 张照片。`);
 const kept=keep.map(index=>spot.images[index]);
 const {paths,cover}=await uploadFoodPhotos(client,photos,thumb);
 const images=[...kept,...paths];
 // The small cover follows the first photo: a new one when it changed, none when there are no photos.
 const nextThumb=!images.length?null:cover??(images[0]===spot.images[0]?spot.thumb:null);
 const {data,error}=await client.from('site_food_spots').update({...ownerRow(input),images,thumb:nextThumb}).eq('id',id).select(FOOD_FIELDS).maybeSingle();
 if(error||!data){await removeFoodPhotos(client,cover?[...paths,cover]:paths);if(error)foodError(error);throw new AccessError(404,'这家店不在星球上了。');}
 const unused=[...spot.images.filter(path=>!images.includes(path)),...(spot.thumb&&spot.thumb!==nextThumb?[spot.thumb]:[]),...(cover&&cover!==nextThumb?[cover]:[])];
 await removeFoodPhotos(client,unused);
 return json({spot:toSpot(data as unknown as FoodRow)});
}catch(error){return fail(error);}}

/** The blogger removes a spot for good, photos included. */
async function handleDELETE(request:NextRequest,{params}:Context){try{
 checkOrigin(request);const {client}=await requireAdmin();const {id}=await params;if(!validId(id))throw new AccessError(404,'这家店不在星球上了。');
 const spot=await current(client,id);
 const {error}=await client.from('site_food_spots').delete().eq('id',id);if(error)foodError(error);
 await removeFoodPhotos(client,spot.thumb?[...spot.images,spot.thumb]:spot.images);
 return json({ok:true});
}catch(error){return fail(error);}}

export const PATCH=changingFood(handlePATCH);
export const DELETE=changingFood(handleDELETE);
