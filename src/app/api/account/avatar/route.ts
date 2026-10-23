import type {NextRequest} from 'next/server';
import {requireMemberApi} from '@/lib/auth/member';
import {checkOrigin,json,fail} from '@/lib/cms/http';
import {ensureMember,communityError} from '@/lib/community/server';
import {communityImage} from '@/lib/community/upload';
import {AccessError} from '@/lib/cms/admin';
import {revalidatePath} from 'next/cache';
export async function POST(request:NextRequest){try{checkOrigin(request);const {client,user}=await requireMemberApi();if(Number(request.headers.get('content-length'))>2*1024*1024+10000)throw new AccessError(413,'头像请控制在 2 MB 以内。');const form=await request.formData(),file=form.get('file');if(!(file instanceof File))throw new AccessError(400,'请选择头像图片。');await ensureMember(client,user);const path=await communityImage(client,user.id,file,'avatars');const result=await client.from('site_member_profiles').update({avatar_path:path}).eq('user_id',user.id).select('user_id,display_name,avatar_path').single();if(result.error){await client.storage.from('site-community').remove([path]);communityError(result.error);}revalidatePath('/account');return json({profile:result.data});}catch(error){return fail(error);}}
