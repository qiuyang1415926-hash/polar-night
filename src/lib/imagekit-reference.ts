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
/** Thumbnail widths ImageKit resizes to; anything else is refused so the signer stays a closed set. */
export const thumbnailWidths=[480,960] as const;
export type ThumbnailWidth=typeof thumbnailWidths[number];
export function thumbnailWidth(value:unknown):ThumbnailWidth|null{const width=Number(value);return (thumbnailWidths as readonly number[]).includes(width)?width as ThumbnailWidth:null;}
/**
 * ImageKit's documented signature: HMAC-SHA1(URL after the endpoint + expiry). A resized copy puts
 * its transformation in the path ("tr:w-480,q-75,f-webp/…"), which is then part of what is signed.
 */
export function signedImageKitUrl(reference:ImageKitReference,endpoint:string,privateKey:string,expiresAt:number,width?:ThumbnailWidth){
 const base=imageKitEndpoint(endpoint);
 if(!base||!idPattern.test(reference.fileId)||!pathPattern.test(reference.path)||!Number.isSafeInteger(expiresAt)||(width!==undefined&&!thumbnailWidth(width)))throw Error("ImageKit 图片地址不正确。");
 const path=`${width?`/tr:w-${width},q-75,f-webp`:""}${reference.path}`;
 const signature=createHmac("sha1",privateKey).update(path.slice(1)+expiresAt).digest("hex");
 return `${base}${path}?ik-t=${expiresAt}&ik-s=${signature}`;
}
/**
 * Expiry rounded up to a half-hour step and then one more step: every link signed in the same
 * half hour is byte-identical, so the browser reuses what it already downloaded instead of
 * fetching each photo again whenever the studio reloads. Links stay valid 30–60 minutes.
 */
export function stableExpiry(now=Date.now(),step=1800){return (Math.floor(now/1000/step)+2)*step;}
