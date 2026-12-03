import {changingMailbox} from '@/lib/community/server';
import type {NextRequest} from 'next/server';
import {requireMemberApi} from '@/lib/auth/member';
import {checkOrigin,json,fail} from '@/lib/cms/http';
import {AccessError} from '@/lib/cms/admin';
import {validId} from '@/lib/cms/validation';
import {communityError} from '@/lib/community/server';
async function handlePATCH(request:NextRequest,{params}:{params:Promise<{id:string}>}){try{checkOrigin(request);const {client,user}=await requireMemberApi();const {id}=await params;if(!validId(id))throw new AccessError(404,'留言不存在。');const raw=await request.json();if(!['visible','hidden'].includes(raw.status))throw new AccessError(400,'留言状态不正确。');const admin=await client.rpc('is_site_admin');let query=client.from('site_letters').update({status:raw.status}).eq('id',id);if(admin.data!==true){if(raw.status!=='hidden')throw new AccessError(403,'只能撤回自己的留言。');query=query.eq('author_id',user.id);}const result=await query.select('id,status').maybeSingle();if(result.error)communityError(result.error);if(!result.data)throw new AccessError(404,'留言不存在或不能修改。');return json({letter:result.data});}catch(error){return fail(error);}}

export const PATCH=changingMailbox(handlePATCH);
