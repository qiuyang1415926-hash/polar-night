import "server-only";
import {randomUUID} from "node:crypto";
import {AccessError} from "./admin";
import {imageKitEndpoint,imageKitReference,signedImageKitUrl,stableExpiry,type ThumbnailWidth} from "../imagekit-reference";
import {readPages} from "./read-pages";
export function imageKitConfig(){
 if(process.env.PHOTO_STORAGE!=="imagekit")return null;
 return credentials();
}
function credentials(){
 const key=process.env.IMAGEKIT_PRIVATE_KEY?.trim(),endpoint=process.env.IMAGEKIT_URL_ENDPOINT?.trim();
 if(!key||!endpoint||!imageKitEndpoint(endpoint))throw new AccessError(503,"ImageKit 尚未配置完整，请填写服务端私钥和 URL endpoint。");
 return {key,endpoint};
}
function authorization(key:string){return `Basic ${Buffer.from(`${key}:`).toString("base64")}`;}
function serviceError(status:number):never{
 if(status===401||status===403)throw new AccessError(503,"ImageKit 连接未通过，请检查私钥与账号权限。");
 if(status===429)throw new AccessError(429,"ImageKit 请求较多，请稍后继续上传。");
 throw new AccessError(503,"ImageKit 暂时无法完成操作，请检查免费额度和网络后重试。");
}
export function imageKitPreview(value:string,width?:ThumbnailWidth){
 const reference=imageKitReference(value);if(!reference)throw new AccessError(503,"云端照片记录不正确。");
 const {key,endpoint}=credentials();return signedImageKitUrl(reference,endpoint,key,stableExpiry(),width);
}
export async function uploadImageKit(file:File,userId:string,extension:string):Promise<string>{
 const {key}=credentials();
 if(file.size>350*1024)throw new AccessError(413,"请使用后台上传，让浏览器先将照片压缩到 350 KB 以内。");
 const name=`${randomUUID()}.${extension}`,folder=`/polar-night/${userId}`,form=new FormData();
 form.set("file",file);form.set("fileName",name);form.set("folder",folder);form.set("useUniqueFileName","false");form.set("overwriteFile","false");form.set("isPrivateFile","true");form.set("responseFields","isPrivateFile");
 const response=await fetch("https://upload.imagekit.io/api/v1/files/upload",{method:"POST",headers:{Authorization:authorization(key)},body:form,cache:"no-store",signal:AbortSignal.timeout(25000)});
 if(!response.ok)serviceError(response.status);
 const data=await response.json() as {fileId?:unknown;filePath?:unknown;isPrivateFile?:unknown};
 const reference=`imagekit:${data.fileId}:${data.filePath}`;
 if(!imageKitReference(reference)||data.filePath!==`${folder}/${name}`||data.isPrivateFile!==true)throw new AccessError(503,"ImageKit 返回的照片信息或私有状态不正确。");
 return reference;
}
/** Only called to roll back this request's new, unattached upload. Recycling never deletes files. */
export async function rollbackImageKit(value:string){
 const reference=imageKitReference(value);if(!reference)return;
 const {key}=credentials();
 await fetch(`https://api.imagekit.io/v1/files/${encodeURIComponent(reference.fileId)}`,{method:"DELETE",headers:{Authorization:authorization(key)},cache:"no-store",signal:AbortSignal.timeout(10000)});
}
export async function downloadImageKit(value:string,width?:ThumbnailWidth){
 const response=await fetch(imageKitPreview(value,width),{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(20000)});
 if(!response.ok)throw new AccessError(503,"云端照片暂时无法显示。");
 return response;
}
export async function imageKitUsage(userId:string){
 const {key}=credentials();
 const files=await readPages<{size?:number}> (async(from,to)=>{
  const query=new URLSearchParams({path:`/polar-night/${userId}`,type:"file",limit:String(to-from+1),skip:String(from),sort:"ASC_CREATED"});
  const response=await fetch(`https://api.imagekit.io/v1/files?${query}`,{headers:{Authorization:authorization(key)},cache:"no-store",signal:AbortSignal.timeout(15000)});
  if(!response.ok)serviceError(response.status);
  const data:unknown=await response.json();
  if(!Array.isArray(data))throw new AccessError(503,"ImageKit 空间统计暂时不可用。");
  return {data,error:null};
 });
 return {usedBytes:files.reduce((sum,file)=>sum+(typeof file.size==="number"?file.size:0),0),fileCount:files.length};
}
