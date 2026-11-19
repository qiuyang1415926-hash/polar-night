"use client";
import {useEffect,useId,useRef,useState} from "react";
import {createPortal} from "react-dom";
import {terms,termsEn} from "@/lib/terms";
import {useLocale} from "@/components/locale-provider";
export function Term({name}:{name:string}){
 const locale=useLocale(),english=locale==="en"?termsEn[name]:undefined,label=english?.name??name,text=english?.text??terms[name]??name;
 const [open,setOpen]=useState(false),[point,setPoint]=useState({left:0,top:0});const trigger=useRef<HTMLButtonElement>(null),panel=useRef<HTMLDivElement>(null),timer=useRef<ReturnType<typeof setTimeout>|null>(null);const id=useId();
 const cancel=()=>{if(timer.current)clearTimeout(timer.current);};function show(){cancel();const rect=trigger.current?.getBoundingClientRect();if(rect)setPoint({left:Math.max(12,Math.min(rect.left,innerWidth-292)),top:Math.min(rect.bottom+12,innerHeight-190)});setOpen(true);}function later(){cancel();timer.current=setTimeout(()=>setOpen(false),180);}
 useEffect(()=>{if(!open)return;const click=(event:PointerEvent)=>{if(!trigger.current?.contains(event.target as Node)&&!panel.current?.contains(event.target as Node))setOpen(false);};const key=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false);};window.addEventListener('pointerdown',click);window.addEventListener('keydown',key);return()=>{window.removeEventListener('pointerdown',click);window.removeEventListener('keydown',key);};},[open]);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 return <><button ref={trigger} className="term-trigger" aria-haspopup="dialog" aria-expanded={open} aria-controls={id} onMouseEnter={show} onMouseLeave={later} onFocus={show} onClick={show}>{label}</button>{open&&createPortal(<div id={id} ref={panel} role="dialog" aria-label={english?`About “${label}”`:`${name}的释义`} className="term-popover" style={point} onMouseEnter={cancel} onMouseLeave={later}><button className="window-x" onClick={()=>setOpen(false)} aria-label={english?"Close":"关闭释义"}>×</button><strong>{label}</strong>{english&&<span className="term-origin" lang="zh-CN">{name}</span>}<p>{text}</p></div>,document.body)}</>;
}
