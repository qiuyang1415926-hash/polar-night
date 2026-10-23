import type {NextRequest} from 'next/server';
import {requireMemberApi} from '@/lib/auth/member';
import {checkOrigin,json,fail} from '@/lib/cms/http';
import {readMember,communityError,ensureMember} from '@/lib/community/server';
import {profileName} from '@/lib/community/types';
import {AccessError} from '@/lib/cms/admin';
import {revalidatePath} from 'next/cache';
export async function GET(){try{const {client,user}=await requireMemberApi();return json({profile:await readMember(client,user)});}catch(error){return fail(error);}}
export async function PATCH(request:NextRequest){try{checkOrigin(request);const {client,user}=await requireMemberApi();if(Number(request.headers.get('content-length'))>2000)throw new AccessError(413,'昵称内容过大。');const raw=await request.json();let display_name;try{display_name=profileName(raw.display_name);}catch(error){throw new AccessError(400,(error as Error).message);}await ensureMember(client,user);const result=await client.from('site_member_profiles').update({display_name}).eq('user_id',user.id).select('user_id,display_name,avatar_path').single();if(result.error)communityError(result.error);revalidatePath('/account');return json({profile:result.data});}catch(error){return fail(error);}}
