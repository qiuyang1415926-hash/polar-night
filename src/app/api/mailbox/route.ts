import {changingMailbox} from '@/lib/community/server';
import {randomUUID} from 'node:crypto';
import type {NextRequest} from 'next/server';
import {memberSession} from '@/lib/auth/member';
import {checkOrigin,json,fail} from '@/lib/cms/http';
import {AccessError} from '@/lib/cms/admin';
import {publicClient} from '@/lib/cms/public-client';
import {readLetters,ensureMember,communityError,readMember,guestKey,postWithPhoto,LETTER_FIELDS} from '@/lib/community/server';
import {guestName,letterText} from '@/lib/community/types';
import {communityImage} from '@/lib/community/upload';
export async function GET(request:Request){try{const page=Number(new URL(request.url).searchParams.get('page')??0);if(!Number.isInteger(page)||page<0||page>100)throw new AccessError(400,'页码不正确。');const kind=new URL(request.url).searchParams.get('kind')==='questions'?'questions':'cards';return json({letters:await readLetters(page,false,kind)});}catch(error){return fail(error);}}
/** Anyone may post: the blogger as themself, everyone else under a nickname through the database's checked function. */
async function handlePOST(request:NextRequest){try{
 checkOrigin(request);if(Number(request.headers.get('content-length'))>3*1024*1024+20000)throw new AccessError(413,'照片请控制在 3 MB 以内。');
 const form=await request.formData(),file=form.get('file');const hasImage=file instanceof File&&file.size>0;
 // A field people never see: bots that fill every input are turned away quietly.
 if(String(form.get('website')??''))throw new AccessError(400,'提交内容格式不正确。');
 let message:string;try{message=letterText(form.get('message')??'',hasImage);}catch(error){throw new AccessError(400,(error as Error).message);}
 const session=await memberSession();
 if(session){const {client,user}=session;await ensureMember(client,user);const profile=await readMember(client,user);const image_path=hasImage?await communityImage(client,user.id,file as File,'letters'):null;const id=randomUUID();const result=await client.from('site_letters').insert({id,author_id:user.id,message,image_path,status:'visible'}).select('id,author_id,guest_name,message,image_path,status,created_at').single();if(result.error){if(image_path)await client.storage.from('site-community').remove([image_path]);communityError(result.error);}return json({letter:{...result.data,profile,comments:[]}},201);}
 let name:string;try{name=guestName(form.get('name'));}catch(error){throw new AccessError(400,(error as Error).message);}
 const client=publicClient();if(!client)throw new AccessError(503,'信箱暂时无法连接，请稍后重试。');
 const key=guestKey(request);
 const id=await postWithPhoto(client,{key,guest:true,file:hasImage?file as File:null,folder:'letters',post:image=>client.rpc('post_guest_letter',{p_name:name,p_message:message,p_image:image,p_key:key})});
 const {data,error}=await client.from('site_letters').select(LETTER_FIELDS).eq('id',id).single();if(error)communityError(error);
 return json({letter:{...data,comments:[]}},201);
}catch(error){return fail(error);}}

export const POST=changingMailbox(handlePOST);
