"use client";
import {useState} from "react";
import type {ActivityItem} from "@/lib/site-content";
import {ActivityCalendar} from "./activity-calendar";
import {MusicWindow} from "./music";
import {Modal} from "./modal";
export function HomeTools({items,today}:{items:ActivityItem[];today:string}){const [open,setOpen]=useState(false);return <aside className="home-tools" aria-label="日常小窗"><button onClick={()=>setOpen(true)}>日历</button><MusicWindow/><Modal open={open} onClose={()=>setOpen(false)} title="日子留下的痕迹" className="calendar-modal"><ActivityCalendar today={today} items={items}/></Modal></aside>;}
