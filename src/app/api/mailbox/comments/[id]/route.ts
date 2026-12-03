import {changingMailbox} from '@/lib/community/server';
import type {NextRequest} from 'next/server';
import {requireAdmin,AccessError} from '@/lib/cms/admin';
import {checkOrigin,json,fail} from '@/lib/cms/http';
import {validId} from '@/lib/cms/validation';
import {communityError} from '@/lib/community/server';
/** Only the blogger hides or restores comments. */
async function handlePATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){try{checkOrigin(request);const {client}=await requireAdmin();const {id}=await params;if(!validId(id))throw new AccessError(404,'评论不存在。');const raw=await request.json();if(!['visible','hidden'].includes(raw.status))throw new AccessError(400,'评论状态不正确。');const result=await client.from('site_letter_comments').update({status:raw.status}).eq('id',id).select('id,status').maybeSingle();if(result.error)communityError(result.error);if(!result.data)throw new AccessError(404,'评论不存在。');return json({comment:result.data});}catch(error){return fail(error);}}

export const PATCH=changingMailbox(handlePATCH);
