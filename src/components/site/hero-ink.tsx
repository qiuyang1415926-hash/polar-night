"use client";
import {useSyncExternalStore} from "react";
let seen=false;
function subscribe(){return ()=>{};}
function firstVisit(){if(seen)return false;try{return sessionStorage.getItem('polar-night.ink')!=='seen';}catch{return true;}}
export function HeroInk(){const show=useSyncExternalStore(subscribe,firstVisit,()=>false);if(!show)return null;return <svg className="hero-ink" viewBox="0 0 260 210" aria-hidden="true" onAnimationEnd={event=>{if(event.target!==event.currentTarget)return;seen=true;try{sessionStorage.setItem('polar-night.ink','seen');}catch{}}}><path d="M30 65 C75 21 129 45 216 24 C180 51 113 51 59 105"/><path d="M65 153 C110 111 155 123 232 96 C188 138 154 155 112 183"/></svg>;}
