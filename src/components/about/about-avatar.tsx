"use client";
import Image from "next/image";
import {useState} from "react";
/**
 * The About portrait. Library photos (/api/media/…) are asked for at 480 px — ImageKit resizes them, so the
 * download is a fraction of the original. If the picture cannot be loaded, the name's first letter stands in.
 */
export function AboutAvatar({src,alt,name}:{src:string;alt:string;name:string}){
 const [broken,setBroken]=useState(false);
 const sized=/^\/api\/media\/[^?]+$/.test(src)?`${src}?w=480`:src;
 if(broken)return <span className="identity-avatar-fallback" aria-hidden="true">{Array.from(name.trim()||"✦")[0]}</span>;
 return <Image src={sized} alt={alt} width={400} height={400} unoptimized loading="eager" fetchPriority="high" onError={()=>setBroken(true)} ref={image=>{if(image?.complete&&image.naturalWidth===0)setBroken(true);}}/>;
}
