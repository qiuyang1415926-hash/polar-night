"use client";
import {useEffect,useRef} from 'react';
/** Moving curtains are rendered locally; no video service or network API is involved. */
export function AuroraCanvas({paused}:{paused:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null),time=useRef(0);
 useEffect(()=>{const el=canvas.current,ctx=el?.getContext('2d');if(!el||!ctx)return;const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0,last=0;
  const draw=(now:number)=>{if(!paused&&!reduced.matches)frame=requestAnimationFrame(draw);if(now-last<40&&!paused&&!reduced.matches)return;const delta=last?Math.min(100,now-last):0;last=now;if(!paused&&!reduced.matches)time.current+=delta*.0001;const t=time.current,w=innerWidth,h=innerHeight;const scale=Math.min(1,1000/w);if(el.width!==Math.round(w*scale)||el.height!==Math.round(h*scale)){el.width=Math.round(w*scale);el.height=Math.round(h*scale);}ctx.setTransform(scale,0,0,scale,0,0);ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='screen';
   for(let band=2;band>=0;band--){const step=w/160;for(let i=-3;i<164;i++){const x=i*step,u=x/w;const drift=t*(.5+band*.12);const fold=Math.sin(u*5.6+drift+band*2)+.35*Math.sin(u*13.2-drift*1.5);const foot=h*(.42+band*.13)+fold*h*.09;const height=h*(.28+.07*Math.sin(u*7+t+band));const brightness=.12+.13*(.5+.5*Math.sin(u*32-t*4+band));const color=band===0?'87,238,173':band===1?'61,181,217':'159,114,221';const gradient=ctx.createLinearGradient(x,foot-height,x,foot+18);gradient.addColorStop(0,`rgba(${color},0)`);gradient.addColorStop(.55,`rgba(${color},${brightness*.34})`);gradient.addColorStop(.94,`rgba(${color},${brightness})`);gradient.addColorStop(1,`rgba(${color},0)`);ctx.fillStyle=gradient;ctx.fillRect(x,foot-height,step*1.6,height+18);}
    ctx.beginPath();for(let i=0;i<=160;i++){const u=i/160,drift=t*(.5+band*.12),y=h*(.42+band*.13)+(Math.sin(u*5.6+drift+band*2)+.35*Math.sin(u*13.2-drift*1.5))*h*.09;if(i)ctx.lineTo(u*w,y);else ctx.moveTo(0,y);}ctx.strokeStyle=band===0?'#88efbd40':'#72ccd42c';ctx.lineWidth=2;ctx.shadowColor=band===0?'#65ffb3':'#82d0ff';ctx.shadowBlur=15;ctx.stroke();ctx.shadowBlur=0;
   }ctx.globalCompositeOperation='source-over';
  };frame=requestAnimationFrame(draw);return()=>cancelAnimationFrame(frame);
 },[paused]);return <canvas ref={canvas} className="aurora-canvas" aria-hidden="true"/>;
}
