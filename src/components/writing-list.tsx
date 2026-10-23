"use client";
import {useState} from "react";
import type {Article} from "@/lib/articles";
import {ContentCollection} from "./collection/content-collection";
import {LayoutSwitch} from "./collection/layout-switch";
import {usePreference} from "./site/preferences";
export function WritingList({articles}:{articles:Article[]}){const [category,setCategory]=useState("全部");const [layout,setLayout]=usePreference("polar-night.writing.layout",["list","grid","orbit"] as const,"list");const topics=["全部",...new Set(articles.map(article=>article.category))];const filtered=articles.filter(article=>category==="全部"||article.category===category);return <><div className="collection-toolbar"><div className="filter-tabs" role="group" aria-label="文章小主题">{topics.map(topic=><button aria-pressed={category===topic} key={topic} onClick={()=>setCategory(topic)}>{topic}</button>)}</div><LayoutSwitch value={layout} onChange={setLayout}/></div><p className="result-count" role="status">{filtered.length} 篇文字</p><ContentCollection layout={layout} items={filtered.map(article=>({id:article.slug,title:article.title,description:article.excerpt,subtitle:`${article.category} · ${article.date} · ${article.readingTime}${article.example?" · 示例":""}`,url:`/writing/${article.slug}`}))}/></>;}
