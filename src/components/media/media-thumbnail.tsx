import Image from "next/image";
import type { LibraryItem } from "@/lib/media-library";
export function MediaThumbnail({item,admin=false,priority=false}:{item:LibraryItem;admin?:boolean;priority?:boolean}){
 const src=item.kind==="photo"?(admin?item.previewSrc??item.src:item.src):item.poster;
 return <>{src?<Image src={src} alt={item.alt} fill sizes="(max-width:700px) 100vw, 650px" unoptimized priority={priority}/>:<video src={item.src} preload="metadata" muted playsInline aria-hidden="true"/>}{item.kind==="video"&&<span className="media-play" aria-hidden="true">▷</span>}</>;
}
