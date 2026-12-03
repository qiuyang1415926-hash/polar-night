import {changingMailbox} from '@/lib/community/server';
import type {NextRequest} from 'next/server';
import {checkOrigin,json,fail} from '@/lib/cms/http';
import {AccessError} from '@/lib/cms/admin';
import {validId} from '@/lib/cms/validation';
import {publicClient} from '@/lib/cms/public-client';
import {communityError,guestKey,reactorKey} from '@/lib/community/server';
import {isReaction} from '@/lib/mailbox-prompts';
/** Leaves a quick mark on a postcard, or takes it back: one of each kind per device. */
async function handlePOST(request:NextRequest,{params}:{params:Promise<{id:string}>}){try{
 checkOrigin(request);const {id}=await params;if(!validId(id))throw new AccessError(404,'这张明信片不存在。');
 if(Number(request.headers.get('content-length'))>500)throw new AccessError(413,'内容过大。');
 const raw=await request.json() as {kind?:unknown;device?:unknown};
 if(!isReaction(raw.kind))throw new AccessError(400,'没有这种回应。');
 if(typeof raw.device!=='string'||!/^[0-9a-f-]{36}$/i.test(raw.device))throw new AccessError(400,'提交内容格式不正确。');
 const client=publicClient();if(!client)throw new AccessError(503,'信箱暂时无法连接，请稍后重试。');
 const {data,error}=await client.rpc('toggle_letter_reaction',{p_letter:id,p_kind:raw.kind,p_reactor:reactorKey(raw.device.toLowerCase()),p_key:guestKey(request)});
 if(error)communityError(error);
 const row=(Array.isArray(data)?data[0]:data) as {active:boolean;total:number};
 return json({active:row.active,total:row.total});
}catch(error){return fail(error);}}

export const POST=changingMailbox(handlePOST,'soon');
