"use client";
import {useState,type ChangeEvent} from "react";
export function MarkdownImport({onImport}:{onImport:(text:string)=>void}){
 const [error,setError]=useState("");
 async function load(event:ChangeEvent<HTMLInputElement>){const file=event.target.files?.[0];event.target.value="";if(!file)return;try{if(file.size>400000)throw Error("Markdown 文件请控制在 400 KB 以内。");onImport((await file.text()).replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/,""));setError("");}catch(error){setError((error as Error).message);}}
 return <div><label className="studio-import">导入 Markdown 正文<input type="file" accept=".md,.txt,text/markdown,text/plain" onChange={load}/></label><small>导入会替换当前正文，支持 Markdown 和 LaTeX 公式。</small>{error&&<p className="auth-error" role="alert">{error}</p>}</div>;
}
