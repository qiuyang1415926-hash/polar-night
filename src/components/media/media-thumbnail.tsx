import {isDirectVideo} from "@/lib/video-url";
import Image from "next/image";
import type { LibraryItem } from "@/lib/media-library";
export function MediaThumbnail({item,admin=false,priority=false}:{item:LibraryItem;admin?:boolean;priority?:boolean}){
 const src=item.kind==="photo"?(admin?item.adminThumbSrc??item.previewSrc??item.src:item.thumbSrc??item.src):item.poster;
 return <>{src?<Image src={src} alt={item.alt} fill sizes="(max-width:700px) 100vw, 650px" unoptimized={!src.startsWith("/images/")} priority={priority}/>:isDirectVideo(item.src)?<video src={item.src} preload="none" muted playsInline aria-hidden="true"/>:<span className="external-video-placeholder" aria-hidden="true"/>}{item.kind==="video"&&<span className="media-play" aria-hidden="true">▷</span>}</>;
}
