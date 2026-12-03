import {requireAdmin,AccessError} from '@/lib/cms/admin';
import {fail} from '@/lib/cms/http';
import {validId} from '@/lib/cms/validation';
import {parseDocument} from '@/lib/cms/document-validation';
import {resourceFormat} from '@/lib/cms/resource-file';
import {resourcePageResponse} from '@/lib/cms/resource-page';
/** An uploaded HTML resource, drafts included, shown to the owner as the page it will be once published. */
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){try{
 const {client}=await requireAdmin();const {id}=await params;if(!validId(id))throw new AccessError(404,'资料不存在。');
 const {data}=await client.from('site_posts').select('body').eq('id',id).eq('category','cms:resource').maybeSingle();const document=data?parseDocument('resource',data.body):null;
 const file=document&&'objectPath' in document.data?document.data.objectPath:undefined;if(!file||!resourceFormat(file)?.page)throw new AccessError(404,'文件不存在。');
 const stored=await client.storage.from('site-resources').download(file);if(stored.error||!stored.data)throw new AccessError(503,'文件暂时无法打开。');
 return resourcePageResponse(await stored.data.text(),'private, no-store');
}catch(error){return fail(error);}}
