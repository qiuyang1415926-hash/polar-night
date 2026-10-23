"use client";
import {useEffect,useRef} from "react";
import {usePathname} from "next/navigation";
import {usePreference} from "./preferences";
export function Appearance(){
 const menu=useRef<HTMLDetailsElement>(null),path=usePathname();
 const [font,setFont]=usePreference("polar-night.font",["rounded","airy","full"] as const,"rounded");
 const [theme,setTheme]=usePreference("polar-night.theme",["light","dark","system","aurora"] as const,"system");
 const [pulse,setPulse]=usePreference("polar-night.pulse",["on","off"] as const,"off");
 const close=()=>{if(menu.current)menu.current.open=false;};
 useEffect(()=>{document.documentElement.dataset.font=font;},[font]);
 useEffect(()=>{const media=matchMedia("(prefers-color-scheme: dark)");const update=()=>{document.documentElement.dataset.theme=theme==="system"?(media.matches?"dark":"light"):theme;};update();media.addEventListener("change",update);return()=>media.removeEventListener("change",update);},[theme]);
 useEffect(()=>{document.documentElement.dataset.pulse=pulse;},[pulse]);
 useEffect(()=>{const outside=(event:PointerEvent)=>{if(!menu.current?.contains(event.target as Node))close();};const key=(event:KeyboardEvent)=>{if(event.key==='Escape')close();};window.addEventListener('pointerdown',outside);window.addEventListener('keydown',key);return()=>{window.removeEventListener('pointerdown',outside);window.removeEventListener('keydown',key);};},[]);
 useEffect(()=>{if(menu.current)menu.current.open=false;},[path]);
 function changeTheme(next:typeof theme){close();const update=()=>{document.documentElement.dataset.theme=next==="system"?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):next;setTheme(next);};if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.startViewTransition(update);else update();}
 return <details ref={menu} className="appearance-menu"><summary>外观</summary><div className="appearance-panel"><button className="window-x" onClick={close} aria-label="关闭外观">×</button><div role="group" aria-label="圆体风格">{([{id:"rounded",label:"温柔圆体"},{id:"airy",label:"微光轻圆"},{id:"full",label:"星体饱圆"}] as const).map(item=><button key={item.id} aria-pressed={font===item.id} onClick={()=>{setFont(item.id);close();}}>{item.label}</button>)}</div><div role="group" aria-label="背景模式">{([{id:"light",label:"极昼"},{id:"dark",label:"极夜"},{id:"aurora",label:"极光"},{id:"system",label:"跟随系统"}] as const).map(item=><button key={item.id} aria-pressed={theme===item.id} onClick={()=>changeTheme(item.id)}>{item.label}</button>)}</div><button aria-pressed={pulse==="on"} onClick={()=>{setPulse(pulse==="on"?"off":"on");close();}}>跃动 · {pulse==="on"?"开启":"关闭"}</button></div></details>;
}
