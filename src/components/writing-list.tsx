"use client";
import {useState} from "react";
import type {Article} from "@/lib/articles";
import {ContentCollection} from "./collection/content-collection";
import {LayoutSwitch} from "./collection/layout-switch";
import {usePreference} from "./site/preferences";
import {useLocale} from "./locale-provider";
import {readingLabel,translator} from "@/lib/i18n";
import {morphName} from "./site/morph";
export function WritingList({articles}:{articles:Article[]}){const locale=useLocale(),t=translator(locale);const [category,setCategory]=useState("全部");const [layout,setLayout]=usePreference("polar-night.writing.layout",["list","grid","orbit"] as const,"list");const topics=["全部",...new Set(articles.map(article=>article.category))];const filtered=articles.filter(article=>category==="全部"||article.category===category);return <><div className="collection-toolbar"><div className="filter-tabs" role="group" aria-label={t("文章小主题","Topics")}>{topics.map(topic=><button aria-pressed={category===topic} key={topic} onClick={()=>setCategory(topic)}>{topic==="全部"?t("全部","All"):topic}</button>)}</div><LayoutSwitch value={layout} onChange={setLayout}/></div><p className="result-count" role="status">{t(`${filtered.length} 篇文字`,`${filtered.length} piece${filtered.length===1?"":"s"}`)}</p><ContentCollection layout={layout} items={filtered.map(article=>({id:article.slug,title:article.title,description:article.excerpt,subtitle:`${article.category} · ${article.date} · ${locale==="en"?readingLabel(article.readingTime,locale):article.readingTime}${article.example?t(" · 示例"," · sample"):""}`,url:`/writing/${article.slug}`,morph:morphName("article",article.slug)}))}/></>;}
