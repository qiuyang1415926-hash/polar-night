import {requireAdmin,AccessError} from '@/lib/cms/admin';
import {fail} from '@/lib/cms/http';
import {validId} from '@/lib/cms/validation';
import {parseDocument} from '@/lib/cms/document-validation';
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){try{const {client}=await requireAdmin();const {id}=await params;if(!validId(id))throw new AccessError(404,'音乐不存在。');const {data}=await client.from('site_posts').select('body').eq('id',id).eq('category','cms:music').maybeSingle();const document=data?parseDocument('music',data.body):null;if(!document||!('objectPath' in document.data)||!document.data.objectPath)throw new AccessError(404,'音乐文件不存在。');const signed=await client.storage.from('site-audio').createSignedUrl(document.data.objectPath,300);if(signed.error)throw new AccessError(503,'音乐暂时无法预览。');return new Response(null,{status:307,headers:{Location:signed.data.signedUrl,'Cache-Control':'private, no-store'}});}catch(error){return fail(error);}}
