"use client";
import {useEffect,useMemo,useRef,useState,type CSSProperties,type ReactNode} from "react";
import {orbitLayout,orbitPoint} from "@/lib/orbit";
import {useT} from "@/components/locale-provider";

/**
 * 圆盘: the collection as a small solar system. Discs circle a sun on tilted orbits, inner orbits faster,
 * nearer discs larger and brighter. It turns slowly by itself; resting the pointer on a disc (or focusing
 * one) stops it, so it can be read and clicked; dragging spins it, with a little momentum; ← → turn it too.
 * Positions are written straight to the discs' style each frame, so React does not re-render while it turns.
 */
const TURN=(2*Math.PI)/90; // the innermost orbit goes round once in a minute and a half
export function OrbitCollection({items,render,media=false}:{items:{id:string}[];render:(id:string)=>ReactNode;media?:boolean}){
 const t=useT();
 const box=useRef<HTMLDivElement>(null),nodes=useRef<(HTMLDivElement|null)[]>([]);
 const [width,setWidth]=useState(0),[paused,setPaused]=useState(false);
 const narrow=width>0&&width<640;
 const node=media?(narrow?84:104):(narrow?100:118);
 const layout=useMemo(()=>orbitLayout(items.length,node,narrow?.62:.5),[items.length,node,narrow]);
 // The whole system scales down to fit; past a point it stops shrinking and scrolls sideways instead.
 const scale=width?Math.max(.62,Math.min(1,(width-8)/layout.width)):1;
 const state=useRef({angle:0,velocity:0,hover:false,drag:null as null|{x:number;angle:number;moved:boolean},visible:true});
 const pausedRef=useRef(paused);
 useEffect(()=>{pausedRef.current=paused;},[paused]);

 useEffect(()=>{const view=box.current;if(!view)return;const observer=new ResizeObserver(()=>setWidth(view.clientWidth));observer.observe(view);return()=>observer.disconnect();},[]);
 // When the system is wider than the box (phones), start with the sun in the middle.
 useEffect(()=>{const view=box.current;if(view)view.scrollLeft=(view.scrollWidth-view.clientWidth)/2;},[scale,layout]);

 useEffect(()=>{
  const still=window.matchMedia("(prefers-reduced-motion: reduce)").matches,s=state.current;
  let frame=0,last=performance.now();
  const place=()=>{
   for(const ring of layout.rings)for(let i=0;i<ring.count;i++){
    const element=nodes.current[ring.start+i];if(!element)continue;
    const {x,y,depth}=orbitPoint(ring,i,s.angle);
    element.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) scale(${(.74+.26*depth).toFixed(3)})`;
    element.style.zIndex=String(10+Math.round(depth*100));
    element.style.setProperty("--depth",depth.toFixed(2));
   }
  };
  const tick=(now:number)=>{
   const dt=Math.min(.05,(now-last)/1000);last=now;
   if(!s.drag){
    if(Math.abs(s.velocity)>.002){s.angle+=s.velocity*dt;s.velocity*=Math.pow(.04,dt);}
    else if(!still&&!pausedRef.current&&!s.hover)s.angle+=TURN*dt;
   }
   place();
   frame=s.visible&&!document.hidden?requestAnimationFrame(tick):0;
  };
  const wake=()=>{if(!frame&&s.visible&&!document.hidden){last=performance.now();frame=requestAnimationFrame(tick);}};
  const observer=new IntersectionObserver(([entry])=>{s.visible=entry.isIntersecting;wake();});
  if(box.current)observer.observe(box.current);
  document.addEventListener("visibilitychange",wake);
  place();wake();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener("visibilitychange",wake);};
 },[layout]);

 return <div className="orbit-view">
  <div className="orbit-instructions">
   <span className="orbit-hint">{t("拖动可以转动，指着一颗就会停下","Drag to spin; point at one to stop it")}</span>
   <button type="button" className="text-link" aria-pressed={paused} onClick={()=>setPaused(value=>!value)}>{paused?t("继续转动","Resume"):t("暂停","Pause")}</button>
  </div>
  <div ref={box} className="orbit-scroll" tabIndex={0} role="group" aria-label={t("圆盘：用 ← → 转动","Orbit: turn it with ← →")}
   onKeyDown={event=>{if(event.key!=="ArrowLeft"&&event.key!=="ArrowRight")return;event.preventDefault();state.current.velocity=0;state.current.angle+=(event.key==="ArrowLeft"?-1:1)*.35;}}
   onPointerDown={event=>{if(event.button!==0)return;state.current.drag={x:event.clientX,angle:state.current.angle,moved:false};state.current.velocity=0;}}
   onPointerMove={event=>{const drag=state.current.drag;if(!drag)return;const dx=event.clientX-drag.x;if(!drag.moved&&Math.abs(dx)>6){drag.moved=true;event.currentTarget.setPointerCapture(event.pointerId);}if(drag.moved){const next=drag.angle-dx/(layout.width*scale*.18);state.current.velocity=(next-state.current.angle)/.016;state.current.angle=next;}}}
   onPointerUp={()=>{const drag=state.current.drag;state.current.drag=null;if(drag?.moved){state.current.velocity=Math.max(-6,Math.min(6,state.current.velocity));box.current?.setAttribute("data-dragged","");}}}
   onPointerCancel={()=>{state.current.drag=null;}}
   onClickCapture={event=>{if(box.current?.hasAttribute("data-dragged")){event.preventDefault();event.stopPropagation();box.current.removeAttribute("data-dragged");}}}
   onDragStart={event=>event.preventDefault()}>
   <div className="orbit-frame" style={{width:layout.width*scale,height:layout.height*scale}}>
    <div className="orbit-board" style={{width:layout.width,height:layout.height,transform:scale<1?`scale(${scale})`:undefined,"--node":`${node}px`,"--sun":`${layout.sun}px`} as CSSProperties}>
     <svg className="orbit-paths" viewBox={`${-layout.width/2} ${-layout.height/2} ${layout.width} ${layout.height}`} aria-hidden="true">{layout.rings.map((ring,k)=><ellipse key={k} cx="0" cy="0" rx={ring.rx} ry={ring.ry}/>)}</svg>
     <span className="orbit-sun" aria-hidden="true"><b>{items.length}</b></span>
     {items.map((item,index)=>{
      const ring=layout.rings.find(r=>index>=r.start&&index<r.start+r.count)!,point=orbitPoint(ring,index-ring.start,0);
      return <div key={item.id} ref={element=>{nodes.current[index]=element;}} className="orbit-node"
       style={{transform:`translate(${point.x.toFixed(1)}px,${point.y.toFixed(1)}px) translate(-50%,-50%) scale(${(.74+.26*point.depth).toFixed(3)})`,zIndex:10+Math.round(point.depth*100),"--depth":point.depth.toFixed(2)} as CSSProperties}
       onPointerEnter={event=>{if(event.pointerType==="mouse")state.current.hover=true;}} onPointerLeave={()=>{state.current.hover=false;}}
       onFocus={()=>{state.current.hover=true;}} onBlur={()=>{state.current.hover=false;}}>{render(item.id)}</div>;
     })}
    </div>
   </div>
  </div>
 </div>;
}
