"use client";
import {useEffect,useRef,useState} from "react";
import {useLocale} from "./locale-provider";
import {translator} from "@/lib/i18n";

/**
 * Draw on the postcard instead of sending a photo: a small paper canvas with a few inks, two pen sizes,
 * undo and clear. "Use it" turns the drawing into a WebP picture that is attached like any photo.
 */
const W=960,H=600,PAPER="#fbf8f1";
const INKS=["#1d2440","#3a6ff7","#e2557a","#f2a33a","#2fa37a","#8a5cf6"];
type Stroke={ink:string;size:number;points:[number,number][]};

export function DoodlePad({onDone,onCancel}:{onDone:(file:File)=>void;onCancel:()=>void}){
 const t=translator(useLocale());
 const canvas=useRef<HTMLCanvasElement>(null),strokes=useRef<Stroke[]>([]),drawing=useRef<Stroke|null>(null);
 const [ink,setInk]=useState(INKS[0]),[size,setSize]=useState(6),[count,setCount]=useState(0),[busy,setBusy]=useState(false);
 function paint(){
  const context=canvas.current?.getContext("2d");if(!context)return;
  context.fillStyle=PAPER;context.fillRect(0,0,W,H);context.lineCap="round";context.lineJoin="round";
  for(const stroke of [...strokes.current,...(drawing.current?[drawing.current]:[])]){
   context.strokeStyle=stroke.ink;context.fillStyle=stroke.ink;context.lineWidth=stroke.size;
   const [first,...rest]=stroke.points;if(!first)continue;
   if(!rest.length){context.beginPath();context.arc(first[0],first[1],stroke.size/2,0,Math.PI*2);context.fill();continue;}
   // Smooth the line through the midpoints, so quick strokes stay round instead of angular.
   context.beginPath();context.moveTo(first[0],first[1]);
   for(let i=1;i<stroke.points.length-1;i++){const [x,y]=stroke.points[i],[nx,ny]=stroke.points[i+1];context.quadraticCurveTo(x,y,(x+nx)/2,(y+ny)/2);}
   const last=stroke.points.at(-1)!;context.lineTo(last[0],last[1]);context.stroke();
  }
 }
 useEffect(()=>{paint();},[]);// the empty paper, painted once
 const at=(event:React.PointerEvent<HTMLCanvasElement>):[number,number]=>{const box=event.currentTarget.getBoundingClientRect();return [(event.clientX-box.left)/box.width*W,(event.clientY-box.top)/box.height*H];};
 function finish(){if(!drawing.current)return;strokes.current.push(drawing.current);drawing.current=null;setCount(strokes.current.length);paint();}
 function use(){
  if(!canvas.current||!strokes.current.length)return;setBusy(true);
  canvas.current.toBlob(blob=>{setBusy(false);if(blob)onDone(new File([blob],blob.type==="image/webp"?"doodle.webp":"doodle.png",{type:blob.type||"image/png"}));},"image/webp",.9);
 }
 return <div className="doodle">
  <canvas ref={canvas} width={W} height={H} className="doodle-paper" aria-label={t("画板：按住拖动来画","Drawing paper: press and drag to draw")}
   onPointerDown={event=>{event.currentTarget.setPointerCapture(event.pointerId);drawing.current={ink,size,points:[at(event)]};paint();}}
   onPointerMove={event=>{if(!drawing.current)return;for(const sample of event.nativeEvent.getCoalescedEvents?.()??[event.nativeEvent]){const box=event.currentTarget.getBoundingClientRect();drawing.current.points.push([(sample.clientX-box.left)/box.width*W,(sample.clientY-box.top)/box.height*H]);}paint();}}
   onPointerUp={finish} onPointerCancel={finish}/>
  <div className="doodle-tools">
   <span className="doodle-inks" role="radiogroup" aria-label={t("颜色","Ink")}>{INKS.map(colour=><button key={colour} type="button" role="radio" aria-checked={ink===colour} aria-label={colour} style={{background:colour}} onClick={()=>setInk(colour)}/>)}</span>
   <span className="doodle-sizes" role="radiogroup" aria-label={t("笔的粗细","Pen size")}>{[3,6,14].map(value=><button key={value} type="button" role="radio" aria-checked={size===value} aria-label={`${value}px`} onClick={()=>setSize(value)}><i style={{width:value+2,height:value+2}}/></button>)}</span>
   <button type="button" className="text-link" disabled={!count} onClick={()=>{strokes.current.pop();setCount(strokes.current.length);paint();}}>{t("撤销","Undo")}</button>
   <button type="button" className="text-link" disabled={!count} onClick={()=>{strokes.current=[];setCount(0);paint();}}>{t("清空","Clear")}</button>
   <span className="doodle-end"><button type="button" className="text-link" onClick={onCancel}>{t("取消","Cancel")}</button><button type="button" className="solid-button" disabled={!count||busy} onClick={use}>{t("贴到明信片上","Put it on the card")}</button></span>
  </div>
 </div>;
}
