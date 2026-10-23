"use client";
import {useEffect,useRef} from "react";
import {usePreference} from "./preferences";
export function Pulse(){
 const canvas=useRef<HTMLCanvasElement>(null);
 const [pulse]=usePreference('polar-night.pulse',['on','off'] as const,'off');
 useEffect(()=>{
  const el=canvas.current,ctx=el?.getContext('2d');if(!el||!ctx)return;
  if(pulse!=='on'){ctx.clearRect(0,0,el.width,el.height);return;}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let target=0,energy=0,pitch=.2,playing=false,kick=0,frame=0,last=0;
  const click=()=>{kick=1;};
  const sound=(event:Event)=>{const data=(event as CustomEvent<{energy:number;pitch:number}>).detail;target=Math.min(1,(data?.energy||0)*4);pitch=data?.pitch||.2;};
  const playback=(event:Event)=>{playing=Boolean((event as CustomEvent<boolean>).detail);if(!playing)target=0;};
  const draw=(now:number)=>{frame=requestAnimationFrame(draw);if(now-last<32||document.hidden)return;last=now;const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,1.5);if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d);el.style.width=`${w}px`;el.style.height=`${h}px`;}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);if(reduced.matches)return;
   energy+=(target-energy)*.2;target*=.97;kick*=.955;
   const amount=(playing?19:0)+energy*85+kick*56;if(amount<.3)return;
   ctx.strokeStyle=getComputedStyle(document.documentElement).getPropertyValue('--foreground');
   for(let line=0;line<3;line++){ctx.globalAlpha=(.58-line*.14)*Math.min(1,amount/15);ctx.lineWidth=2.3-line*.45;
    for(const edge of [0,1]){ctx.beginPath();for(let y=0;y<=h;y+=3){const envelope=Math.pow(Math.sin(y/h*Math.PI),.6);const wave=Math.sin(y*(.008+pitch*.018)-now*.0025+line*.5)+.22*Math.sin(y*.022+now*.0018);const x=edge===0?38+line*10+wave*amount*envelope*.6:w-38-line*10-wave*amount*envelope*.6;if(y===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}}
   ctx.globalAlpha=1;
  };
  window.addEventListener('pointerdown',click);window.addEventListener('polar-night-audio',sound);window.addEventListener('polar-night-playing',playback);frame=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(frame);ctx.clearRect(0,0,el.width,el.height);window.removeEventListener('pointerdown',click);window.removeEventListener('polar-night-audio',sound);window.removeEventListener('polar-night-playing',playback);};
 },[pulse]);
 return <canvas ref={canvas} className="pulse-canvas" aria-hidden="true"/>;
}
