/** Video page URLs open externally; only media-file URLs belong in <video>. */
export function isDirectVideo(src:string){
 try{return /\.(mp4|webm)$/i.test(new URL(src,"https://local.invalid").pathname);}catch{return false;}
}
