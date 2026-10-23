import {randomUUID} from 'node:crypto';
import type {NextRequest} from 'next/server';
import {requireMemberApi} from '@/lib/auth/member';
import {checkOrigin,json,fail} from '@/lib/cms/http';
import {AccessError} from '@/lib/cms/admin';
import {readLetters,ensureMember,communityError,readMember} from '@/lib/community/server';
import {letterText} from '@/lib/community/types';
import {communityImage} from '@/lib/community/upload';
export async function GET(request:Request){try{const page=Number(new URL(request.url).searchParams.get('page')??0);if(!Number.isInteger(page)||page<0||page>100)throw new AccessError(400,'页码不正确。');return json({letters:await readLetters(page)});}catch(error){return fail(error);}}
export async function POST(request:NextRequest){try{checkOrigin(request);const {client,user}=await requireMemberApi();if(Number(request.headers.get('content-length'))>3*1024*1024+20000)throw new AccessError(413,'留言图片请控制在 3 MB 以内。');const form=await request.formData(),file=form.get('file');const hasImage=file instanceof File&&file.size>0;let message;try{message=letterText(form.get('message')??'',hasImage);}catch(error){throw new AccessError(400,(error as Error).message);}await ensureMember(client,user);const profile=await readMember(client,user);const image_path=hasImage?await communityImage(client,user.id,file as File,'letters'):null;const id=randomUUID();const result=await client.from('site_letters').insert({id,author_id:user.id,message,image_path,status:'visible'}).select('id,author_id,message,image_path,status,created_at').single();if(result.error){if(image_path)await client.storage.from('site-community').remove([image_path]);communityError(result.error);}return json({letter:{...result.data,profile}},201);}catch(error){return fail(error);}}
