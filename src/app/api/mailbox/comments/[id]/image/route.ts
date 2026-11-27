import {publicClient} from '@/lib/cms/public-client';
import {validId} from '@/lib/cms/validation';
import {communityFile,missing} from '@/lib/community/image-response';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){const {id}=await params;if(!validId(id))return missing();const client=publicClient();if(!client)return missing();const {data}=await client.from('site_letter_comments').select('image_path').eq('id',id).eq('status','visible').maybeSingle();return data?.image_path?communityFile(data.image_path):missing();}
