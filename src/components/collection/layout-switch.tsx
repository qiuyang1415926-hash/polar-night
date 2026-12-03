"use client";
import {useT} from "@/components/locale-provider";
export type LayoutMode="list"|"grid"|"orbit";
/** Small drawings for the three layouts: lines, four tiles, a planet on its orbit. */
const icons:Record<LayoutMode,React.ReactNode>={
 list:<><rect x="2" y="3" width="12" height="2.4" rx="1.2"/><rect x="2" y="6.8" width="12" height="2.4" rx="1.2"/><rect x="2" y="10.6" width="12" height="2.4" rx="1.2"/></>,
 grid:<><rect x="2" y="2" width="5.4" height="5.4" rx="1.8"/><rect x="8.6" y="2" width="5.4" height="5.4" rx="1.8"/><rect x="2" y="8.6" width="5.4" height="5.4" rx="1.8"/><rect x="8.6" y="8.6" width="5.4" height="5.4" rx="1.8"/></>,
 orbit:<><circle cx="8" cy="8" r="2.6"/><ellipse cx="8" cy="8" rx="6.4" ry="3.4" fill="none" stroke="currentColor" strokeWidth="1.3" transform="rotate(-18 8 8)"/><circle cx="13.2" cy="5.6" r="1.4"/></>,
};
export function LayoutSwitch({value,onChange}:{value:LayoutMode;onChange:(value:LayoutMode)=>void}){const t=useT();return <div className="layout-switch" role="group" aria-label={t("选择摆放方式","Choose a layout")}>{([{id:"list",name:t("竖排","List")},{id:"grid",name:t("模块","Grid")},{id:"orbit",name:t("圆盘","Orbit")}] as const).map(mode=><button key={mode.id} aria-pressed={value===mode.id} onClick={()=>onChange(mode.id)}><svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true">{icons[mode.id]}</svg>{mode.name}</button>)}</div>;}
