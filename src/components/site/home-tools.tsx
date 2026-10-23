"use client";
import Link from "next/link";
import {useState} from "react";
import type {ActivityItem} from "@/lib/site-content";
import {ActivityCalendar} from "./activity-calendar";
import {MusicWindow} from "./music";
import {Modal} from "./modal";
export function HomeTools({items,today,member=true}:{items:ActivityItem[];today:string;member?:boolean}){const [open,setOpen]=useState(false);return <aside className="home-tools" aria-label="日常小窗"><button onClick={()=>setOpen(true)}>日历</button><MusicWindow/><Modal open={open} onClose={()=>setOpen(false)} title="日子留下的痕迹" className="calendar-modal">{member?<ActivityCalendar today={today} items={items}/>:<div className="calendar-locked"><p>Every day leaves a little light behind.</p><Link className="solid-button" href="/sign-in?next=%2Fjournal">登录后查看每日随记与内容</Link></div>}</Modal></aside>;}
