import type {NextRequest} from 'next/server';
import {memberSession} from '@/lib/auth/member';
import {AccessError,requireAdmin} from '@/lib/cms/admin';
import {checkOrigin,fail,json} from '@/lib/cms/http';
import {publicClient} from '@/lib/cms/public-client';
import {ensureMember,guestKey} from '@/lib/community/server';
import {guestName} from '@/lib/community/types';
import {GUEST_PHOTOS,OWNER_PHOTOS,foodInput} from '@/lib/food';
import {BODY_LIMIT,FOOD_FIELDS,changingFood,foodError,ownerRow,readFood,readPublicFood,readSpotForm,removeFoodPhotos,sweepOrphans,toSpot,uploadFoodPhotos,type FoodRow} from '@/lib/food-server';

/** Every visible spot, from the cache; ?all=1 gives the signed-in blogger the hidden ones too. */
export async function GET(request:Request){try{
 if(new URL(request.url).searchParams.get('all')==='1'){const {client}=await requireAdmin();return json({spots:await readFood(client,true)});}
 return json({spots:await readPublicFood()});
}catch(error){return fail(error);}}

/** Anyone may add a spot: the blogger with routes and up to six photos, a visitor under a nickname with up to two. */
async function handlePOST(request:NextRequest){try{
 checkOrigin(request);if(Number(request.headers.get('content-length'))>BODY_LIMIT)throw new AccessError(413,'照片加起来太大了，请少选一两张。');
 const form=await request.formData();
 // A field people never see: bots that fill every input are turned away quietly.
 if(String(form.get('website')??''))throw new AccessError(400,'提交内容格式不正确。');
 const {raw,photos,thumb}=readSpotForm(form);
 const session=await memberSession();
 if(session){
  const {client,user}=session;
  let input;try{input=foodInput(raw,true);}catch(error){throw new AccessError(400,(error as Error).message);}
  if(photos.length>OWNER_PHOTOS)throw new AccessError(400,`每家店最多 ${OWNER_PHOTOS} 张照片。`);
  await ensureMember(client,user);
  const {paths,cover}=await uploadFoodPhotos(client,photos,thumb);
  const result=await client.from('site_food_spots').insert({...ownerRow(input),author_id:user.id,images:paths,thumb:cover,status:'visible'}).select(FOOD_FIELDS).single();
  if(result.error){await removeFoodPhotos(client,cover?[...paths,cover]:paths);foodError(result.error);}
  return json({spot:toSpot(result.data as unknown as FoodRow)},201);
 }
 let input,name:string;
 try{input=foodInput(raw,false);name=guestName(form.get('name'));}catch(error){throw new AccessError(400,(error as Error).message);}
 if(photos.length>GUEST_PHOTOS)throw new AccessError(400,`每家店最多 ${GUEST_PHOTOS} 张照片。`);
 const client=publicClient();if(!client)throw new AccessError(503,'美食星球暂时无法连接，请稍后重试。');
 const key=guestKey(request);
 // Ask first, so a post that would be refused never leaves a photo behind.
 const allowed=await client.rpc('guest_food_allowed',{p_key:key});if(allowed.error)foodError(allowed.error);if(allowed.data!==true)foodError({code:'P0001'});
 const {paths,cover}=await uploadFoodPhotos(client,photos,thumb);
 const posted=await client.rpc('post_guest_food',{p_name:name,p_spot:{name:input.name,dish:input.dish,note:input.note,address:input.address,place:input.place,latitude:input.latitude,longitude:input.longitude,kind:input.kind},p_images:paths,p_thumb:cover,p_key:key});
 if(posted.error){await removeFoodPhotos(client,cover?[...paths,cover]:paths);foodError(posted.error);}
 if(paths.length)sweepOrphans(client);
 const {data,error}=await client.from('site_food_spots').select(FOOD_FIELDS).eq('id',posted.data as string).single();if(error)foodError(error);
 return json({spot:toSpot(data as unknown as FoodRow)},201);
}catch(error){return fail(error);}}

export const POST=changingFood(handlePOST);
