"use client";
import Link from "next/link";
import {OrbitCollection} from "./orbit-collection";
import type {LayoutMode} from "./layout-switch";
import {Morph} from "@/components/site/morph";
export type CollectionItem={id:string;title:string;description:string;subtitle:string;url:string;external?:boolean;morph?:string};
export function ContentCollection({items,layout}:{items:CollectionItem[];layout:LayoutMode}){
 function link(item:CollectionItem,orbit=false){const children=<><span className="collection-item-subtitle">{orbit?item.subtitle.split(" · ")[0]:item.subtitle}</span>{item.morph&&!orbit?<Morph name={item.morph}><h2>{item.title}</h2></Morph>:<h2>{item.title}</h2>}{!orbit&&<p>{item.description}</p>}<span className="collection-item-arrow" aria-hidden="true">↗</span></>;return item.external?<a href={item.url} target="_blank" rel="noopener noreferrer" className={orbit?"orbit-content":"content-entry"}>{children}</a>:<Link href={item.url} className={orbit?"orbit-content":"content-entry"}>{children}</Link>;}
 if(layout==="orbit")return <OrbitCollection items={items} render={id=>link(items.find(item=>item.id===id)!,true)}/>;
 return <div className={`content-collection layout-${layout}`}>{items.map(item=><article key={item.id}>{link(item)}</article>)}</div>;
}
