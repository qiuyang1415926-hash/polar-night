"use client";
import {useEffect,useState} from "react";
import {studioFetch} from "./api";
type Usage={usedBytes:number;fileCount:number;photoProvider:"imagekit"|"supabase";imagekit:{usedBytes:number|null;fileCount:number|null;error?:string}|null};
export function StorageMeter({version}:{version:number}){
 const [usage,setUsage]=useState<Usage|null>(null),[error,setError]=useState("");
 useEffect(()=>{let active=true;studioFetch<Usage>("/api/admin/storage").then(result=>{if(active){setUsage(result);setError("");}}).catch(()=>{if(active)setError("空间统计暂时不可用。");});return()=>{active=false;};},[version]);
 return <div className="storage-meter">{usage?<><p>照片上传至 {usage.photoProvider==="imagekit"?"ImageKit 云端图库":"Supabase"}</p>{usage.imagekit&&<>{usage.imagekit.usedBytes!==null?<><p>ImageKit · 本站照片已用 {(usage.imagekit.usedBytes/1024/1024).toFixed(1)} MB · {usage.imagekit.fileCount} 张</p><meter min={0} max={3_000_000_000} value={usage.imagekit.usedBytes} aria-label="ImageKit 本站照片相对免费方案 3 GB 的占用"/></>:<p role="status">{usage.imagekit.error}</p>}<p className="quiet-note">免费方案 3 GB，按每张 300 KB 估算约一万张；实际数量取决于图片大小。这里只统计本网站上传目录，全账号额度及月流量请以 ImageKit 控制台为准。</p></>}<p>Supabase · 已用 {(usage.usedBytes/1024/1024).toFixed(1)} MB · {usage.fileCount} 个文件</p><meter min={0} max={1_000_000_000} value={usage.usedBytes} aria-label="Supabase 相对免费方案 1 GB 的存储占用"/><p className="quiet-note">Supabase 免费方案按 1 GB 估算，用于原有照片、音乐、PDF 资料和信箱附件。回收站保留文件，仍占空间。未启用任何付费升级。</p></>:<p className="quiet-note" role="status">{error||"正在统计空间…"}</p>}</div>;
}
