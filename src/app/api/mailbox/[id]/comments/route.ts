import {changingMailbox} from '@/lib/community/server';
import type {NextRequest} from 'next/server';
import {memberSession} from '@/lib/auth/member';
import {checkOrigin,json,fail} from '@/lib/cms/http';
import {AccessError} from '@/lib/cms/admin';
import {validId} from '@/lib/cms/validation';
import {publicClient} from '@/lib/cms/public-client';
import {communityError,guestKey,postWithPhoto,COMMENT_FIELDS} from '@/lib/community/server';
import {guestName,letterText} from '@/lib/community/types';
/** A comment under a postcard, from anyone. The blogger's comments carry their own name and avatar. */
async function handlePOST(request:NextRequest,{params}:{params:Promise<{id:string}>}){try{
 checkOrigin(request);const {id}=await params;if(!validId(id))throw new AccessError(404,'这张明信片不存在。');
 if(Number(request.headers.get('content-length'))>3*1024*1024+20000)throw new AccessError(413,'照片请控制在 3 MB 以内。');
 const form=await request.formData(),file=form.get('file');const hasImage=file instanceof File&&file.size>0;
 if(String(form.get('website')??''))throw new AccessError(400,'提交内容格式不正确。');
 let message:string;try{message=letterText(form.get('message')??'',hasImage,1000);}catch(error){throw new AccessError(400,(error as Error).message);}
 const session=await memberSession();let name='';
 if(!session){try{name=guestName(form.get('name'));}catch(error){throw new AccessError(400,(error as Error).message);}}
 const client=session?.client??publicClient();if(!client)throw new AccessError(503,'信箱暂时无法连接，请稍后重试。');
 const key=guestKey(request);
 const commentId=await postWithPhoto(client,{key,guest:!session,file:hasImage?file as File:null,folder:'comments',post:image=>client.rpc('post_letter_comment',{p_letter:id,p_name:name||null,p_message:message,p_image:image,p_key:key})});
 const {data,error}=await client.from('site_letter_comments').select(COMMENT_FIELDS).eq('id',commentId).single();if(error)communityError(error);
 return json({comment:data},201);
}catch(error){return fail(error);}}

export const POST=changingMailbox(handlePOST);
