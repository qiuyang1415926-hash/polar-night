import type {NextRequest} from 'next/server';
import {AccessError} from '@/lib/cms/admin';
import {checkOrigin,fail,json} from '@/lib/cms/http';
import {publicClient} from '@/lib/cms/public-client';
import {validId} from '@/lib/cms/validation';
import {guestKey,reactorKey} from '@/lib/community/server';
import {changingFood,foodError} from '@/lib/food-server';

/** 想吃 ("I want to eat this"), or taking it back: once per device per spot. */
async function handlePOST(request:NextRequest,{params}:{params:Promise<{id:string}>}){try{
 checkOrigin(request);const {id}=await params;if(!validId(id))throw new AccessError(404,'这家店不在星球上了。');
 if(Number(request.headers.get('content-length'))>500)throw new AccessError(413,'内容过大。');
 const raw=await request.json() as {device?:unknown};
 if(typeof raw.device!=='string'||!/^[0-9a-f-]{36}$/i.test(raw.device))throw new AccessError(400,'提交内容格式不正确。');
 const client=publicClient();if(!client)throw new AccessError(503,'美食星球暂时无法连接，请稍后重试。');
 const {data,error}=await client.rpc('toggle_food_mark',{p_spot:id,p_reactor:reactorKey(`food:${raw.device.toLowerCase()}`),p_key:guestKey(request)});
 if(error)foodError(error);
 const row=(Array.isArray(data)?data[0]:data) as {active:boolean;total:number};
 return json({active:row.active,total:row.total});
}catch(error){return fail(error);}}

export const POST=changingFood(handlePOST,'soon');
