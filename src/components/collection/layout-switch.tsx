"use client";
export type LayoutMode="list"|"grid"|"orbit";
export function LayoutSwitch({value,onChange}:{value:LayoutMode;onChange:(value:LayoutMode)=>void}){return <div className="layout-switch" role="group" aria-label="选择摆放方式">{[{id:"list",name:"竖排",symbol:"☰"},{id:"grid",name:"模块",symbol:"▦"},{id:"orbit",name:"圆盘",symbol:"◉"}].map(mode=><button key={mode.id} aria-pressed={value===mode.id} onClick={()=>onChange(mode.id as LayoutMode)}><span aria-hidden="true">{mode.symbol}</span>{mode.name}</button>)}</div>;}
