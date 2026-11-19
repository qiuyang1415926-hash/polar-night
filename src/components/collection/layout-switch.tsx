"use client";
import {useT} from "@/components/locale-provider";
export type LayoutMode="list"|"grid"|"orbit";
export function LayoutSwitch({value,onChange}:{value:LayoutMode;onChange:(value:LayoutMode)=>void}){const t=useT();return <div className="layout-switch" role="group" aria-label={t("选择摆放方式","Choose a layout")}>{[{id:"list",name:t("竖排","List"),symbol:"☰"},{id:"grid",name:t("模块","Grid"),symbol:"▦"},{id:"orbit",name:t("圆盘","Orbit"),symbol:"◉"}].map(mode=><button key={mode.id} aria-pressed={value===mode.id} onClick={()=>onChange(mode.id as LayoutMode)}><span aria-hidden="true">{mode.symbol}</span>{mode.name}</button>)}</div>;}
