import {isDirectVideo} from "@/lib/video-url";
import type { LibraryItem } from "@/lib/media-library";
import { FadeImage } from "./fade-image";
/** `eager`: the first cover on the page, fetched at once and ahead of the rest. */
export function MediaThumbnail({item,admin=false,eager=false,sizes="(max-width:460px) 100vw, (max-width:900px) 50vw, 420px"}:{item:LibraryItem;admin?:boolean;eager?:boolean;sizes?:string}){
 const src=item.kind==="photo"?(admin?item.adminThumbSrc??item.previewSrc??item.src:item.thumbSrc??item.src):item.poster;
 return <>{src?<FadeImage src={src} alt={item.alt} fill sizes={sizes} {...(eager?{loading:"eager" as const,fetchPriority:"high" as const}:{})}/>:isDirectVideo(item.src)?<video src={item.src} preload="none" muted playsInline aria-hidden="true"/>:<span className="external-video-placeholder" aria-hidden="true"/>}{item.kind==="video"&&<span className="media-play" aria-hidden="true">▷</span>}</>;
}
