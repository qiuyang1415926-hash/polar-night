"use client";
import {useEffect,useState} from "react";
import {studioFetch} from "./api";

/** One line, shown only while the retired Board still has pieces or files stored; gone once they are deleted. */
export function RetiredBoard(){
 const [left,setLeft]=useState<{pieces:number;files:number}|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 useEffect(()=>{let active=true;studioFetch<{pieces:number;files:number}>("/api/admin/retired-board").then(data=>{if(active)setLeft(data);}).catch(()=>{});return()=>{active=false;};},[]);
 if(!left||(!left.pieces&&!left.files))return null;
 async function remove(){if(!window.confirm(`彻底删除旧展板的 ${left!.pieces} 件展品${left!.files?`和 ${left!.files} 个附件`:""}？删除后无法恢复。`))return;setBusy(true);setError("");try{setLeft(await studioFetch("/api/admin/retired-board",{method:"DELETE"}));}catch(failure){setError(failure instanceof Error?failure.message:"删除失败。");}finally{setBusy(false);}}
 return <p className="retired-board quiet-note">展板已经去掉，数据库里还留着 {left.pieces} 件旧展品{left.files?`和 ${left.files} 个附件`:""}。<button type="button" className="text-link" disabled={busy} onClick={remove}>{busy?"正在删除…":"彻底删除"}</button>{error&&<span role="alert"> {error}</span>}</p>;
}
