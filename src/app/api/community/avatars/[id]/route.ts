import {publicClient} from '@/lib/cms/public-client';
import {validId} from '@/lib/cms/validation';
import {communityFile,missing} from '@/lib/community/image-response';
/**
 * The avatar's address carries its file name (?v=…), and a new avatar gets a new name: a versioned
 * request is cached for good at the edge and in the browser. An unversioned one is checked each time.
 */
export async function GET(request:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;if(!validId(id))return missing();
 const client=publicClient();if(!client)return missing();
 const {data}=await client.from('site_member_profiles').select('avatar_path').eq('user_id',id).maybeSingle();
 if(!data?.avatar_path)return missing();
 const versioned=new URL(request.url).searchParams.get('v')===data.avatar_path.split('/').at(-1);
 return communityFile(data.avatar_path,versioned?undefined:'no-store');
}
