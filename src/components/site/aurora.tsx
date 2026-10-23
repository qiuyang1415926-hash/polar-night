"use client";
import Image from "next/image";
import {useEffect,useState} from "react";
import {usePreference} from "./preferences";
import {AuroraCanvas} from "./aurora-canvas";
import {auroraScenes} from "@/lib/aurora";
export function AuroraScene(){
 const [theme]=usePreference('polar-night.theme',['light','dark','system','aurora'] as const,'system');
 const [index,setIndex]=useState(0);
 useEffect(()=>{
  if(theme!=='aurora'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const timer=setInterval(()=>{if(!document.hidden)setIndex(value=>(value+1)%auroraScenes.length);},20000);
  return()=>clearInterval(timer);
 },[theme]);
 if(theme!=='aurora')return null;
 return <div className="aurora-scene" aria-hidden="true">{auroraScenes.map((item,i)=><Image unoptimized key={item.src} src={item.src} alt="" fill sizes="100vw" className={i===index?'is-current':''}/>)}<div className="aurora-shade"/><AuroraCanvas paused={false}/></div>;
}
