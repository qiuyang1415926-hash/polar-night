/** Resize in the browser before uploading. The original local file is untouched. */
export async function compressPhoto(file:File):Promise<File>{
 if(file.size>40*1024*1024)throw Error("原图超过 40 MB，请先缩小后再上传。");
 if(!/\.(jpe?g|png|webp)$/i.test(file.name))throw Error("请选择 JPEG、PNG 或 WebP 照片。");
 let image:ImageBitmap;try{image=await createImageBitmap(file,{imageOrientation:"from-image"});}catch{throw Error("照片无法解码，请换成 JPEG、PNG 或 WebP 格式。");}
 try{
  const canvas=document.createElement("canvas");const context=canvas.getContext("2d");if(!context)throw Error("浏览器暂时无法压缩图片。");
  for(const edge of [1920,1600,1280]){
   const scale=Math.min(1,edge/Math.max(image.width,image.height));canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));context.drawImage(image,0,0,canvas.width,canvas.height);
   for(const quality of [.82,.70,.58]){const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",quality));if(blob&&blob.size<=350*1024){if(file.size<=blob.size&&scale===1)return file;return new File([blob],file.name.replace(/\.[^.]+$/,".webp"),{type:blob.type});}}
  }
  throw Error("照片无法压缩到 350 KB 以内，请缩小后重试。");
 }finally{image.close();}
}
/** A small square-ish cover (≤ 480 px on its long edge, WebP) for maps and lists, made from a photo or an image already on the page. */
export async function thumbnailPhoto(source:Blob,edge=480):Promise<File>{
 let image:ImageBitmap;try{image=await createImageBitmap(source,{imageOrientation:"from-image"});}catch{throw Error("照片无法解码，请换成 JPEG、PNG 或 WebP 格式。");}
 try{
  const scale=Math.min(1,edge/Math.max(image.width,image.height)),canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
  const context=canvas.getContext("2d");if(!context)throw Error("浏览器暂时无法压缩图片。");context.drawImage(image,0,0,canvas.width,canvas.height);
  const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/webp",.76));if(!blob)throw Error("浏览器暂时无法压缩图片。");
  return new File([blob],"cover.webp",{type:blob.type});
 }finally{image.close();}
}
