import {changingMailbox} from '@/lib/community/server';
import type {NextRequest} from 'next/server';
import {requireAdmin,AccessError} from '@/lib/cms/admin';
import {checkOrigin,json,fail} from '@/lib/cms/http';
import {validId} from '@/lib/cms/validation';
import {communityError} from '@/lib/community/server';
import {promptInput} from '@/lib/mailbox-prompts';
async function handlePATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){try{
 checkOrigin(request);const {client}=await requireAdmin();const {id}=await params;if(!validId(id))throw new AccessError(404,'问题不存在。');
 if(Number(request.headers.get('content-length'))>4000)throw new AccessError(413,'内容过大。');
 let row;try{row=promptInput(await request.json());}catch(error){throw new AccessError(400,(error as Error).message);}
 const {data,error}=await client.from('site_mailbox_prompts').update(row).eq('id',id).select('id,theme,zh,en,status,created_at').maybeSingle();
 if(error){if(error.code==='23505')throw new AccessError(409,'已经有一模一样的问题了。');communityError(error);}
 if(!data)throw new AccessError(404,'问题不存在。');
 return json({prompt:data});
}catch(error){return fail(error);}}
/** Deletes an added question; for a hidden built-in one, this brings it back. */
async function handleDELETE(request:NextRequest,{params}:{params:Promise<{id:string}>}){try{
 checkOrigin(request);const {client}=await requireAdmin();const {id}=await params;if(!validId(id))throw new AccessError(404,'问题不存在。');
 const {error}=await client.from('site_mailbox_prompts').delete().eq('id',id);if(error)communityError(error);
 return json({ok:true});
}catch(error){return fail(error);}}

export const PATCH=changingMailbox(handlePATCH);

export const DELETE=changingMailbox(handleDELETE);
