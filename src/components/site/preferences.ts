"use client";
import {useSyncExternalStore} from "react";
const listeners=new Set<()=>void>();const memory=new Map<string,string>();
function subscribe(listener:()=>void){listeners.add(listener);window.addEventListener("storage",listener);return()=>{listeners.delete(listener);window.removeEventListener("storage",listener);};}
export function usePreference<T extends string>(key:string,choices:readonly T[],fallback:T):[T,(value:T)=>void]{
 function snapshot(){let value=memory.get(key);try{value=localStorage.getItem(key)??value;}catch{}return choices.includes(value as T)?value as T:fallback;}
 const value=useSyncExternalStore(subscribe,snapshot,()=>fallback);
 function set(next:T){memory.set(key,next);try{localStorage.setItem(key,next);}catch{}listeners.forEach(listener=>listener());}
 return [value,set];
}
