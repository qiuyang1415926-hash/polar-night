import {createHmac} from "node:crypto";
const idPattern=/^[a-zA-Z0-9_-]{1,160}$/;
const pathPattern=/^\/polar-night\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(?:jpg|png|webp)$/i;
export type ImageKitReference={fileId:string;path:string};
export function imageKitReference(value:string):ImageKitReference|null{
 const match=/^imagekit:([^:]+):(.+)$/.exec(value);
 return match&&idPattern.test(match[1])&&pathPattern.test(match[2])?{fileId:match[1],path:match[2]}:null;
}
export function imageKitEndpoint(value:string){
 return /^https:\/\/ik\.imagekit\.io\/[a-zA-Z0-9_-]+\/?$/.test(value)?value.replace(/\/$/,""):null;
}
/** ImageKit's documented signature: HMAC-SHA1(path without leading slash + expiry). */
export function signedImageKitUrl(reference:ImageKitReference,endpoint:string,privateKey:string,expiresAt:number){
 const base=imageKitEndpoint(endpoint);
 if(!base||!idPattern.test(reference.fileId)||!pathPattern.test(reference.path)||!Number.isSafeInteger(expiresAt))throw Error("ImageKit 图片地址不正确。");
 const signature=createHmac("sha1",privateKey).update(reference.path.slice(1)+expiresAt).digest("hex");
 return `${base}${reference.path}?ik-t=${expiresAt}&ik-s=${signature}`;
}
