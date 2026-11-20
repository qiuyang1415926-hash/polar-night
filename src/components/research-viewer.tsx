"use client";
import {useEffect,useRef,useState} from "react";
import type {ResearchWork} from "@/lib/cms/documents";
import {LinkedText} from "./linked-text";
import {ArticleBody} from "./article-body";
import {GameOfLife} from "./game-of-life";
import {useT} from "./locale-provider";
export function ResearchViewer({work,embedded=false,id}:{work:ResearchWork;embedded?:boolean;id?:string}){
 const [running,setRunning]=useState(false),[revision,setRevision]=useState(0),t=useT(),box=useRef<HTMLElement>(null),stopped=useRef(false);
 // A game starts by itself the first time it scrolls into view (still sandboxed, no network); stopping it is respected.
 useEffect(()=>{if(work.mode!=="game")return;const node=box.current;if(!node)return;const observer=new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&!stopped.current){setRunning(true);observer.disconnect();}},{threshold:.35});observer.observe(node);return()=>observer.disconnect();},[work.mode]);
 const source=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:system-ui;margin:16px}canvas{max-width:100%}</style>${work.code}`;
 if(work.mode==='life')return <GameOfLife title={work.title} description={work.description} id={id}/>;
 const Heading=embedded?'h3':'h1';
 return <article ref={box} id={id} className={`research-viewer ${work.mode==='note'?'research-note':''}`}><Heading>{work.title}</Heading>{work.mode==='note'?<ArticleBody body={work.description}/>:<p><LinkedText text={work.description}/></p>}{work.mode==="game"&&<div className="research-run"><button className="solid-button" onClick={()=>{stopped.current=running;setRunning(!running);setRevision(value=>value+1);}}>{running?t("停止作品","Stop"):t("运行作品","Run it")}</button>{running&&<iframe key={revision} title={work.title} sandbox="allow-scripts" referrerPolicy="no-referrer" allow="camera 'none'; microphone 'none'; geolocation 'none'; clipboard-read 'none'; clipboard-write 'none'" srcDoc={source}/>}</div>}{['code','game'].includes(work.mode)&&<details open={work.mode==="code"}><summary>{t("查看代码","View code")} · {work.language||"Source"}</summary><pre><code>{work.code}</code></pre></details>}{work.link&&<a className="text-link" href={work.link} target="_blank" rel="noopener noreferrer">{t("相关链接 ↗","Related link ↗")}</a>}</article>;
}
