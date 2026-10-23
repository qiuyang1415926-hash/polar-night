"use client";
import {useEffect,useState} from "react";
import {studioFetch} from "./api";
type Usage={usedBytes:number;fileCount:number};
export function StorageMeter({version}:{version:number}){
 const [usage,setUsage]=useState<Usage|null>(null),[error,setError]=useState("");
 useEffect(()=>{let active=true;studioFetch<Usage>("/api/admin/storage").then(result=>{if(active){setUsage(result);setError("");}}).catch(()=>{if(active)setError("空间统计暂时不可用。");});return()=>{active=false;};},[version]);
 return <div className="storage-meter">{usage?<><p>已用 {(usage.usedBytes/1024/1024).toFixed(1)} MB · {usage.fileCount} 个文件</p><meter min={0} max={1_000_000_000} value={usage.usedBytes} aria-label="相对免费方案 1 GB 的存储占用"/><p className="quiet-note">当前按免费方案 1 GB 估算，实际额度以 Supabase 控制台为准。照片、音乐和信箱附件共用空间，回收站文件仍占空间。</p></>:<p className="quiet-note" role="status">{error||"正在统计空间…"}</p>}</div>;
}
