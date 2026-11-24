"use client";

import {useEffect,useRef} from "react";
import {useMusic} from "./music";
import {usePreference} from "./preferences";

export function Pulse(){
 const left=useRef<HTMLCanvasElement>(null),right=useRef<HTMLCanvasElement>(null);
 const motion=useRef({energy:0,kick:0,kickTarget:0,pitch:0,phase:0,base:0});
 const [pulse]=usePreference("polar-night.pulse",["on","off"] as const,"off");
 const {playing,sample}=useMusic();

 useEffect(()=>{
  if(pulse!=="on")return;
  const state=motion.current,reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const canvases=[left.current,right.current];
  const contexts=canvases.map(canvas=>canvas?.getContext("2d"));
  let frame=0,last=0,width=0,height=0,steps=0;
  let positions=new Float32Array(0),envelope=new Float32Array(0);

  const clear=()=>{for(const ctx of contexts)ctx?.clearRect(0,0,width,height);};
  const draw=(now:number)=>{
   frame=0;
   if(document.hidden||reduced.matches)return;
   const dt=last?Math.min(.05,(now-last)/1000):1/60;
   last=now;
   const levels=playing?sample(now):null;
   let weight=0,total=0;
   if(levels){
    const {bytes}=levels;
    for(let i=0;i<bytes.length;i++){weight+=bytes[i]*i;total+=bytes[i];}
   }
   const target=Math.min(1,(levels?.energy??0)*1.25);
   const ease=(rate:number)=>1-Math.exp(-rate*dt);
   state.energy+=(target-state.energy)*ease(target>state.energy?8:3);
   state.pitch+=((levels&&total?weight/total/levels.bytes.length:.2)-state.pitch)*ease(2);
   state.base+=((playing?1:0)-state.base)*ease(3);
   state.kick+=(state.kickTarget-state.kick)*ease(13);
   state.kickTarget*=Math.exp(-4*dt);
   state.phase+=dt*(1.5+state.energy*.8);

   clear();
   const amount=state.base*.13+state.energy*.28+state.kick*.36;
   if(amount>.003){
    for(let edge=0;edge<contexts.length;edge++){
     const ctx=contexts[edge];if(!ctx)continue;
     for(let line=0;line<3;line++){
      const phase=state.phase+line*.56+edge*1.2;
      const inset=width*(.27+line*.15);
      ctx.globalAlpha=(.5-line*.12)*Math.min(1,amount*7);
      ctx.lineWidth=1.6-line*.3;
      ctx.beginPath();
      for(let i=0;i<=steps;i++){
       const y=positions[i],along=i/steps;
       const wave=Math.sin(along*5.8-phase)+(.17+state.pitch*.35)*Math.sin(along*13+phase*.7);
       const x=inset+wave*width*amount*envelope[i];
       const mirrored=edge===0?x:width-x;
       if(i===0)ctx.moveTo(mirrored,y);else ctx.lineTo(mirrored,y);
      }
      ctx.stroke();
     }
     ctx.globalAlpha=1;
    }
   }
   if(playing||amount>.003||state.kickTarget>.003)wake();else last=0;
  };
  const wake=()=>{if(!frame&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(draw);};

  const updateColour=()=>{
   const ink=getComputedStyle(document.documentElement).getPropertyValue("--foreground").trim()||"#888";
   for(const ctx of contexts){
    if(!ctx)continue;
    const fade=ctx.createLinearGradient(0,0,0,height);
    fade.addColorStop(0,"transparent");fade.addColorStop(.22,ink);
    fade.addColorStop(.78,ink);fade.addColorStop(1,"transparent");
    ctx.strokeStyle=fade;ctx.lineJoin="round";ctx.lineCap="round";
   }
   wake();
  };
  const resize=()=>{
   const canvas=canvases[0];if(!canvas)return;
   const box=canvas.getBoundingClientRect(),ratio=Math.min(devicePixelRatio||1,1.5);
   width=box.width;height=box.height;
   steps=Math.max(1,Math.ceil(height/6));
   positions=new Float32Array(steps+1);
   envelope=new Float32Array(steps+1);
   for(let i=0;i<=steps;i++){
    positions[i]=height*i/steps;
    envelope[i]=Math.sin(Math.PI*i/steps);
   }
   canvases.forEach((el,index)=>{
    if(!el)return;
    el.width=Math.round(width*ratio);el.height=Math.round(height*ratio);
    contexts[index]?.setTransform(ratio,0,0,ratio,0,0);
   });
   updateColour();
  };

  const click=()=>{
   if(reduced.matches)return;
   state.kickTarget=1;wake();
  };
  const visibility=()=>{
   cancelAnimationFrame(frame);frame=0;last=0;
   if(reduced.matches)clear();else wake();
  };
  const theme=new MutationObserver(updateColour);
  theme.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  const size=new ResizeObserver(resize);
  if(canvases[0])size.observe(canvases[0]);
  window.addEventListener("pointerdown",click,{passive:true});
  document.addEventListener("visibilitychange",visibility);
  reduced.addEventListener("change",visibility);
  resize();
  return()=>{
   cancelAnimationFrame(frame);theme.disconnect();size.disconnect();
   window.removeEventListener("pointerdown",click);
   document.removeEventListener("visibilitychange",visibility);
   reduced.removeEventListener("change",visibility);
  };
 },[pulse,playing,sample]);

 if(pulse!=="on")return null;
 return <>
  <canvas ref={left} className="pulse-canvas pulse-canvas-left" aria-hidden="true"/>
  <canvas ref={right} className="pulse-canvas pulse-canvas-right" aria-hidden="true"/>
 </>;
}
