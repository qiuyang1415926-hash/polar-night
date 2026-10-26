import {requireAdmin,AccessError} from "@/lib/cms/admin";
import {json,fail} from "@/lib/cms/http";
import {imageKitConfig,imageKitUsage} from "@/lib/cms/imagekit";
export async function GET(){try{
 const {client,user}=await requireAdmin();
 const cloud=imageKitConfig();
 const imagekit=cloud?await imageKitUsage(user.id).catch(()=>({usedBytes:null,fileCount:null,error:"ImageKit 已启用，空间统计暂时不可用；请在控制台查看额度。"})):null;
 const buckets=await Promise.all(["site-media","site-audio","site-community","site-resources"].map(async bucket=>{
  let usedBytes=0,fileCount=0;const folders=[""];
  while(folders.length){
   const prefix=folders.shift()!;
   for(let offset=0;;offset+=500){
    const {data,error}=await client.storage.from(bucket).list(prefix,{limit:500,offset,sortBy:{column:"name",order:"asc"}});
    if(error||!data)throw new AccessError(503,"暂时无法统计存储空间，请稍后刷新。");
    for(const entry of data){if(entry.id){usedBytes+=Number(entry.metadata?.size??0);fileCount++;}else folders.push(prefix?`${prefix}/${entry.name}`:entry.name);}
    if(data.length<500)break;
   }
  }
  return {bucket,usedBytes,fileCount};
 }));
 return json({photoProvider:cloud?"imagekit":"supabase",imagekit,usedBytes:buckets.reduce((sum,b)=>sum+b.usedBytes,0),fileCount:buckets.reduce((sum,b)=>sum+b.fileCount,0),buckets});
}catch(error){return fail(error);}}
