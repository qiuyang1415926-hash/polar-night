import {changingMailbox} from '@/lib/community/server';
import type {NextRequest} from 'next/server';
import {requireAdmin,AccessError} from '@/lib/cms/admin';
import {checkOrigin,json,fail} from '@/lib/cms/http';
import {communityError,readPrompts} from '@/lib/community/server';
import {promptInput} from '@/lib/mailbox-prompts';
export async function GET(){try{await requireAdmin();return json({prompts:await readPrompts(true)});}catch(error){return fail(error);}}
/** Adds a question, or (status 'hidden' with a built-in question's text) hides a built-in one. */
async function handlePOST(request:NextRequest){try{
 checkOrigin(request);const {client}=await requireAdmin();
 if(Number(request.headers.get('content-length'))>4000)throw new AccessError(413,'内容过大。');
 let row;try{row=promptInput(await request.json());}catch(error){throw new AccessError(400,(error as Error).message);}
 const {data,error}=await client.from('site_mailbox_prompts').upsert(row,{onConflict:'zh'}).select('id,theme,zh,en,status,created_at').single();
 if(error)communityError(error);
 return json({prompt:data},201);
}catch(error){return fail(error);}}

export const POST=changingMailbox(handlePOST);
