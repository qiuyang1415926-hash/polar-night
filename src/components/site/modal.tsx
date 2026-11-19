"use client";
import {useEffect,useRef,type ReactNode} from "react";
import {useT} from "@/components/locale-provider";
export function Modal({open,onClose,title,children,className="",keepMounted=false}:{keepMounted?:boolean;open:boolean;onClose:()=>void;title:string;children:ReactNode;className?:string}){
 const ref=useRef<HTMLDialogElement>(null),t=useT();
 useEffect(()=>{const dialog=ref.current;if(!open){if(dialog?.open)dialog.close();return;}const trigger=document.activeElement as HTMLElement|null;dialog?.showModal();const previous=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{dialog?.close();document.body.style.overflow=previous;trigger?.focus();};},[open]);
 return <dialog ref={ref} className={`site-modal ${className}`} aria-label={title} onCancel={event=>{event.preventDefault();onClose();}} onClick={event=>{if(event.currentTarget===event.target)onClose();}}><div className="site-modal-top"><h2>{title}</h2><button className="text-link" onClick={onClose} aria-label={t(`关闭${title}`,`Close ${title}`)}>×</button></div>{(open||keepMounted)&&children}</dialog>;
}
