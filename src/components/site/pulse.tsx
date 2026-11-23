"use client";
import {useEffect,useRef} from "react";
import {usePreference} from "./preferences";

/*
 * Lines down both edges of the page that sway when you click and breathe with the music.
 * They live only in the middle band of the screen and fade out before the header and the
 * corners, so they never run through the wordmark, the orrery or the mini player.
 * Motion is time-based and eased (fast attack, slow release), so it stays smooth at any
 * frame rate and with a jumpy spectrum.
 */
export function Pulse(){
 const canvas=useRef<HTMLCanvasElement>(null);
 const [pulse]=usePreference('polar-night.pulse',['on','off'] as const,'off');
 useEffect(()=>{
  const el=canvas.current,ctx=el?.getContext('2d');if(!el||!ctx)return;
  if(pulse!=='on'){ctx.clearRect(0,0,el.width,el.height);return;}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let target=0,energy=0,pitch=.2,pitchTarget=.2,playing=false,base=0,kick=0,phase=0,frame=0,last=performance.now(),colour='';
  const readColour=()=>{colour=getComputedStyle(document.documentElement).getPropertyValue('--foreground').trim()||'#888';};
  readColour();const themeWatch=new MutationObserver(readColour);themeWatch.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class','style']});
  const click=()=>{kick=1;};
  const sound=(event:Event)=>{const data=(event as CustomEvent<{energy:number;pitch:number}>).detail;target=Math.min(1,(data?.energy||0)*3.2);pitchTarget=data?.pitch||.2;};
  const playback=(event:Event)=>{playing=Boolean((event as CustomEvent<boolean>).detail);if(!playing)target=0;};
  const draw=(now:number)=>{
   frame=requestAnimationFrame(draw);
   const dt=Math.min(.05,(now-last)/1000);last=now;if(document.hidden)return;
   const w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio,2);
   if(el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){el.width=Math.round(w*d);el.height=Math.round(h*d);el.style.width=`${w}px`;el.style.height=`${h}px`;}
   ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);if(reduced.matches)return;
   // Exponential easing against real time: rise quickly with the beat, settle slowly.
   const ease=(rate:number)=>1-Math.exp(-rate*dt);
   energy+=(target-energy)*ease(target>energy?9:2.5);
   pitch+=(pitchTarget-pitch)*ease(1.5);
   base+=((playing?1:0)-base)*ease(1.8);
   kick*=Math.exp(-2.8*dt);
   phase+=dt*(1.4+energy*1.2);
   const amount=base*14+energy*46+kick*40;if(amount<.3)return;
   const top=Math.min(150,h*.18),bottom=h-Math.min(150,h*.2),span=bottom-top;if(span<80)return;
   const fade=ctx.createLinearGradient(0,top,0,bottom);
   fade.addColorStop(0,'transparent');fade.addColorStop(.22,colour);fade.addColorStop(.78,colour);fade.addColorStop(1,'transparent');
   ctx.strokeStyle=fade;ctx.lineCap='round';ctx.lineJoin='round';
   const frequency=.006+pitch*.01,strength=Math.min(1,amount/12);
   for(let line=0;line<3;line++){
    ctx.globalAlpha=(.5-line*.13)*strength;ctx.lineWidth=1.8-line*.4;
    for(const edge of [0,1]){
     ctx.beginPath();
     for(let y=top;y<=bottom+4;y+=4){
      const along=(y-top)/span,envelope=Math.sin(Math.min(1,along)*Math.PI);
      const wave=Math.sin(y*frequency-phase*1.6+line*.55+edge*1.3)+.25*Math.sin(y*frequency*2.3+phase*1.1);
      const offset=wave*amount*envelope*.55,inset=30+line*9;
      const x=edge===0?inset+offset:w-inset-offset;
      if(y===top)ctx.moveTo(x,y);else ctx.lineTo(x,y);
     }
     ctx.stroke();
    }
   }
   ctx.globalAlpha=1;
  };
  window.addEventListener('pointerdown',click);window.addEventListener('polar-night-audio',sound);window.addEventListener('polar-night-playing',playback);frame=requestAnimationFrame(draw);
  return()=>{cancelAnimationFrame(frame);themeWatch.disconnect();ctx.clearRect(0,0,el.width,el.height);window.removeEventListener('pointerdown',click);window.removeEventListener('polar-night-audio',sound);window.removeEventListener('polar-night-playing',playback);};
 },[pulse]);
 return <canvas ref={canvas} className="pulse-canvas" aria-hidden="true"/>;
}
