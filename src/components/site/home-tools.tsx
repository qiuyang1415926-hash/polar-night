"use client";
import {useState} from "react";
import type {ActivityItem} from "@/lib/site-content";
import {ActivityCalendar} from "./activity-calendar";
import {MusicWindow} from "./music";
import {Modal} from "./modal";
import {useT} from "@/components/locale-provider";
export function HomeTools({items,today}:{items:ActivityItem[];today:string}){const [open,setOpen]=useState(false),t=useT();return <aside className="home-tools" aria-label={t("日常小窗","Daily windows")}><button onClick={()=>setOpen(true)}>{t("日历","Calendar")}</button><MusicWindow/><Modal open={open} onClose={()=>setOpen(false)} title={t("日子留下的痕迹","Traces the days left")} className="calendar-modal"><ActivityCalendar today={today} items={items}/></Modal></aside>;}
