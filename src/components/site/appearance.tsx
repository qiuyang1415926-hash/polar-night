"use client";
import {useEffect,useRef} from "react";
import {usePathname} from "next/navigation";
import {usePreference} from "./preferences";
import {useT} from "@/components/locale-provider";
export function Appearance(){
 const menu=useRef<HTMLDetailsElement>(null),path=usePathname(),t=useT();
 const [font,setFont]=usePreference("polar-night.font",["rounded","airy","full"] as const,"rounded");
 const [theme,setTheme]=usePreference("polar-night.theme",["light","dark","system","blue"] as const,"system");
 const [pulse,setPulse]=usePreference("polar-night.pulse",["on","off"] as const,"off");
 const [stardust,setStardust]=usePreference("polar-night.stardust",["on","off"] as const,"on");
 const close=()=>{if(menu.current)menu.current.open=false;};
 useEffect(()=>{document.documentElement.dataset.font=font;},[font]);
 useEffect(()=>{const media=matchMedia("(prefers-color-scheme: dark)");const update=()=>{document.documentElement.dataset.theme=theme==="system"?(media.matches?"dark":"light"):theme;};update();media.addEventListener("change",update);return()=>media.removeEventListener("change",update);},[theme]);
 useEffect(()=>{document.documentElement.dataset.pulse=pulse;},[pulse]);
 useEffect(()=>{const outside=(event:PointerEvent)=>{if(!menu.current?.contains(event.target as Node))close();};const key=(event:KeyboardEvent)=>{if(event.key==='Escape')close();};window.addEventListener('pointerdown',outside);window.addEventListener('keydown',key);return()=>{window.removeEventListener('pointerdown',outside);window.removeEventListener('keydown',key);};},[]);
 useEffect(()=>{if(menu.current)menu.current.open=false;},[path]);
 function changeTheme(next:typeof theme){close();const update=()=>{document.documentElement.dataset.theme=next==="system"?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):next;setTheme(next);};if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.setAttribute('data-theme-switching','');document.startViewTransition(update).finished.finally(()=>document.documentElement.removeAttribute('data-theme-switching'));}else update();}
 return <details ref={menu} className="appearance-menu"><summary>{t("外观","Theme")}</summary><div className="appearance-panel"><button className="window-x" onClick={close} aria-label={t("关闭外观","Close theme menu")}>×</button><div role="group" aria-label={t("圆体风格","Type style")}>{([{id:"rounded",label:t("温柔圆体","Soft rounded")},{id:"airy",label:t("微光轻圆","Light & airy")},{id:"full",label:t("星体饱圆","Full & bold")}] as const).map(item=><button key={item.id} aria-pressed={font===item.id} onClick={()=>{setFont(item.id);close();}}>{item.label}</button>)}</div><div role="group" aria-label={t("背景模式","Background")}>{([{id:"light",label:t("极昼","Polar day")},{id:"dark",label:t("极夜","Polar night")},{id:"blue",label:t("蓝调","Blue hour")},{id:"system",label:t("跟随系统","Match system")}] as const).map(item=><button key={item.id} aria-pressed={theme===item.id} onClick={()=>changeTheme(item.id)}>{item.label}</button>)}</div><button aria-pressed={pulse==="on"} onClick={()=>{setPulse(pulse==="on"?"off":"on");close();}}>{t("跃动","Pulse")} · {pulse==="on"?t("开启","on"):t("关闭","off")}</button><button aria-pressed={stardust==="on"} onClick={()=>{setStardust(stardust==="on"?"off":"on");close();}}>{t("星尘光标","Stardust")} · {stardust==="on"?t("开启","on"):t("关闭","off")}</button><button onClick={()=>{close();window.dispatchEvent(new Event("polar-night-meteors"));}}>{t("来一场流星雨 ✦","Meteor shower ✦")}</button></div></details>;
}
