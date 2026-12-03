"use client";
import Image from "next/image";
import Link from "next/link";
import {createContext,startTransition,useCallback,useContext,useEffect,useMemo,useRef,useState,type KeyboardEvent as ReactKeyboardEvent,type ReactNode} from "react";
import {createPortal} from "react-dom";
import type {PublicTrack} from "@/lib/site-content";
import {LinkedText} from "@/components/linked-text";
import {Modal} from "./modal";
import {useT} from "@/components/locale-provider";

/*
 * One player for the whole site. It lives in the root layout, so music keeps going across page
 * changes, and every window (the home cover's, the /music page, the side dock) drives the same
 * audio element instead of each mounting its own.
 *
 * Two elements: uploaded tracks are fetched with CORS and routed through an analyser for the
 * visuals; external links may not allow CORS, and an element routed through Web Audio plays a
 * non-CORS source as silence, so those play on an element that is never connected.
 */

type Repeat="off"|"all"|"one";
type Status="idle"|"loading"|"ready"|"error";
type Levels={bytes:Uint8Array<ArrayBuffer>;energy:number};
type MusicApi={
 tracks:PublicTrack[];status:Status;listError:string;track:PublicTrack|undefined;index:number;
 playing:boolean;buffering:boolean;started:boolean;current:number;duration:number;volume:number;repeat:Repeat;error:string;
 loadTracks:()=>void;provideTracks:(list:PublicTrack[])=>void;
 play:(index?:number)=>void;toggle:()=>void;next:()=>void;previous:()=>void;seek:(seconds:number)=>void;
 setVolume:(value:number)=>void;cycleRepeat:()=>void;sample:(now:number)=>Levels;
};
const MusicContext=createContext<MusicApi|null>(null);
export function useMusic(){const value=useContext(MusicContext);if(!value)throw Error("MusicProvider is missing");return value;}
const VOLUME_KEY="polar-night.music-volume",REPEAT_KEY="polar-night.music-repeat";

export function MusicProvider({children}:{children:ReactNode}){
 const t=useT();
 const [tracks,setTracks]=useState<PublicTrack[]>([]),[status,setStatus]=useState<Status>("idle"),[listError,setListError]=useState("");
 const [slug,setSlug]=useState<string|null>(null),[playing,setPlaying]=useState(false),[buffering,setBuffering]=useState(false),[started,setStarted]=useState(false);
 const [current,setCurrent]=useState(0),[duration,setDuration]=useState(0),[volume,setVolumeState]=useState(.85),[repeat,setRepeat]=useState<Repeat>("all"),[error,setError]=useState("");
 const corsAudio=useRef<HTMLAudioElement>(null),plainAudio=useRef<HTMLAudioElement>(null);
 const graph=useRef<{context:AudioContext;analyser:AnalyserNode|null}|null>(null);
 const loaded=useRef<{slug:string;element:HTMLAudioElement}|null>(null),retried=useRef<string|null>(null);
 // The track a press of play would start, loaded ahead (link resolved, first bytes buffered) before anyone presses it.
 const primed=useRef<string|null>(null);
 const levels=useRef<Levels>({bytes:new Uint8Array(128),energy:0});
 const lastSample=useRef(-1);
 const index=Math.max(0,tracks.findIndex(item=>item.slug===slug)),track=tracks[index];
 // Handlers registered on media elements and Media Session read the latest values from here.
 const live=useRef({tracks,index,repeat});
 useEffect(()=>{live.current={tracks,index,repeat};},[tracks,index,repeat]);

 useEffect(()=>{try{const stored=Number(localStorage.getItem(VOLUME_KEY));const mode=localStorage.getItem(REPEAT_KEY);/* A transition: an urgent update here would reach the page before it has hydrated and make React redraw the whole page (the home title replayed). */startTransition(()=>{if(stored>0&&stored<=1)setVolumeState(stored);if(mode==="off"||mode==="all"||mode==="one")setRepeat(mode);});}catch{/* storage unavailable */}},[]);
 useEffect(()=>{for(const element of [corsAudio.current,plainAudio.current])if(element)element.volume=volume;},[volume]);

 const loadTracks=useCallback(()=>{
  if(status==="loading"||status==="ready")return;setStatus("loading");setListError("");
  fetch("/api/music",{cache:"no-store"}).then(response=>{if(!response.ok)throw Error();return response.json() as Promise<{tracks:PublicTrack[]}>;})
   .then(data=>{setTracks(list=>list.length?list:data.tracks);setStatus("ready");})
   .catch(()=>{setListError(t("音乐列表暂时无法读取。","The playlist could not be loaded."));setStatus("error");});
 },[status,t]);
 const provideTracks=useCallback((list:PublicTrack[])=>{setTracks(list);setStatus("ready");},[]);

 // Web Audio has to be unlocked inside the click itself (Safari, iOS); the element is only
 // routed through the analyser once the context is actually running, so a context the browser
 // keeps suspended can never silence the music.
 const unlock=useCallback(()=>{
  const AudioContextClass=window.AudioContext??(window as typeof window&{webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
  if(!AudioContextClass)return;
  try{
   if(!graph.current)graph.current={context:new AudioContextClass(),analyser:null};
   const state=graph.current;
   const connect=()=>{
    const element=corsAudio.current;if(state.analyser||!element||state.context.state!=="running")return;
    const analyser=state.context.createAnalyser();analyser.fftSize=256;analyser.smoothingTimeConstant=.78;
    state.context.createMediaElementSource(element).connect(analyser);analyser.connect(state.context.destination);
    state.analyser=analyser;levels.current.bytes=new Uint8Array(analyser.frequencyBinCount);
   };
   if(state.context.state==="running")connect();else void state.context.resume().then(connect).catch(()=>{});
  }catch{/* playback continues without visuals */}
 },[]);

 const play=useCallback((target?:number)=>{
  const list=live.current.tracks,chosen=list[target??live.current.index];if(!chosen)return;
  const element=chosen.objectPath?corsAudio.current:plainAudio.current,other=chosen.objectPath?plainAudio.current:corsAudio.current;
  if(!element)return;
  unlock();other?.pause();setError("");setSlug(chosen.slug);setStarted(true);primed.current=null;
  if(loaded.current?.slug!==chosen.slug||loaded.current.element!==element){
   element.src=chosen.url;loaded.current={slug:chosen.slug,element};retried.current=null;setCurrent(0);setDuration(0);
  }else if(element.ended)element.currentTime=0;
  setBuffering(true);
  element.play().catch((reason:DOMException)=>{
   if(reason?.name==="AbortError")return;setBuffering(false);
   setError(reason?.name==="NotAllowedError"?t("浏览器拦截了自动播放，请再点一次播放。","The browser blocked playback. Press play once more."):t("这首音乐暂时无法播放，请稍后重试。","This track can’t play right now. Please try again later."));
  });
 },[t,unlock]);
 // As soon as the playlist is known, the first track's link is resolved and its opening buffered on
 // the idle element, so the first press plays at once instead of waiting on the network.
 useEffect(()=>{
  if(started||loaded.current)return;const first=tracks[0];if(!first)return;
  const element=first.objectPath?corsAudio.current:plainAudio.current;if(!element)return;
  element.src=first.url;loaded.current={slug:first.slug,element};primed.current=first.slug;
 },[tracks,started]);
 const active=useCallback(()=>loaded.current?.element??null,[]);
 const toggle=useCallback(()=>{const element=active();if(!element||element.paused)play();else element.pause();},[active,play]);
 const next=useCallback(()=>{const {tracks:list,index:at}=live.current;if(!list.length)return;play((at+1)%list.length);},[play]);
 const previous=useCallback(()=>{const element=active(),{tracks:list,index:at}=live.current;if(!list.length)return;if(element&&element.currentTime>4){element.currentTime=0;return;}play((at-1+list.length)%list.length);},[active,play]);
 const seek=useCallback((seconds:number)=>{const element=active();if(!element||!Number.isFinite(seconds))return;element.currentTime=Math.max(0,Math.min(seconds,element.duration||seconds));setCurrent(element.currentTime);},[active]);
 const setVolume=useCallback((value:number)=>{const clamped=Math.max(0,Math.min(1,value));setVolumeState(clamped);try{localStorage.setItem(VOLUME_KEY,String(clamped));}catch{}},[]);
 const cycleRepeat=useCallback(()=>setRepeat(mode=>{const value:Repeat=mode==="all"?"one":mode==="one"?"off":"all";try{localStorage.setItem(REPEAT_KEY,value);}catch{}return value;}),[]);

 const sample=useCallback((now:number):Levels=>{
  const state=levels.current,element=active(),analyser=graph.current?.analyser;
  // Both canvases can reuse the spectrum when they draw in the same animation frame.
  if(lastSample.current===now)return state;
  lastSample.current=now;
  if(!element||element.paused){state.bytes.fill(0);state.energy=0;return state;}
  if(analyser&&element===corsAudio.current){analyser.getByteFrequencyData(state.bytes);}
  else{const time=now/1000;for(let i=0;i<state.bytes.length;i++){const fall=1-i/state.bytes.length;state.bytes[i]=Math.max(0,(Math.sin(time*2.1+i*.37)*.5+.5)*(Math.sin(time*1.3+i*.11)*.3+.7)*170*fall);}}
  let low=0,total=0;const lowEnd=Math.max(1,state.bytes.length>>3);
  for(let i=0;i<state.bytes.length;i++){total+=state.bytes[i];if(i<lowEnd)low+=state.bytes[i];}
  state.energy=Math.min(1,(low/lowEnd/255)*.7+(total/state.bytes.length/255)*.9);return state;
 },[active]);

 // Lock screen, headset buttons and keyboard media keys.
 useEffect(()=>{
  if(!("mediaSession" in navigator)||!track)return;
  navigator.mediaSession.metadata=new MediaMetadata({title:track.title,artist:track.artist||undefined,artwork:track.cover?[{src:new URL(track.cover,location.href).href}]:undefined});
 },[track]);
 useEffect(()=>{
  if(!("mediaSession" in navigator))return;const session=navigator.mediaSession;
  const handlers:[MediaSessionAction,MediaSessionActionHandler][]=[["play",()=>play()],["pause",()=>active()?.pause()],["nexttrack",next],["previoustrack",previous],["seekto",details=>seek(details.seekTime??0)]];
  for(const [action,handler] of handlers){try{session.setActionHandler(action,handler);}catch{/* unsupported action */}}
  return()=>{for(const [action] of handlers){try{session.setActionHandler(action,null);}catch{}}};
 },[play,next,previous,seek,active]);
 useEffect(()=>{if("mediaSession" in navigator)navigator.mediaSession.playbackState=!started?"none":playing?"playing":"paused";},[playing,started]);

 useEffect(()=>{
  const cleanups:(()=>void)[]=[];
  for(const el of [corsAudio.current,plainAudio.current]){
   if(!el)continue;const mine=()=>loaded.current?.element===el;
   const handlers:Record<string,()=>void>={
    playing:()=>{if(mine()){setPlaying(true);setBuffering(false);}},
    pause:()=>{if(mine()){setPlaying(false);setBuffering(false);}},
    waiting:()=>{if(mine())setBuffering(true);},
    canplay:()=>{if(mine())setBuffering(false);},
    timeupdate:()=>{if(mine())setCurrent(el.currentTime);},
    durationchange:()=>{if(mine())setDuration(Number.isFinite(el.duration)?el.duration:0);},
    ended:()=>{
     if(!mine())return;const {tracks:list,index:at,repeat:mode}=live.current;
     if(mode==="one")play(at);else if(at<list.length-1)play(at+1);else if(mode==="all"&&list.length)play(0);else setPlaying(false);
    },
    error:()=>{
     const now=loaded.current;if(!now||now.element!==el)return;
     // A track only loaded ahead fails quietly; pressing play loads it again from scratch.
     if(primed.current===now.slug){primed.current=null;loaded.current=null;return;}
     const chosen=live.current.tracks.find(item=>item.slug===now.slug);
     // Uploaded tracks are served through a signed link that expires after an hour: fetch a
     // fresh one once and continue from the same moment.
     if(chosen?.objectPath&&retried.current!==chosen.slug){
      retried.current=chosen.slug;const at=el.currentTime;
      el.src=`${chosen.url}?retry=${Date.now()}`;
      el.addEventListener("loadedmetadata",()=>{el.currentTime=at;void el.play().catch(()=>{});},{once:true});return;
     }
     setPlaying(false);setBuffering(false);setError(t("这首音乐暂时无法播放，请稍后重试。","This track can’t play right now. Please try again later."));
    },
   };
   for(const [name,handler] of Object.entries(handlers))el.addEventListener(name,handler);
   cleanups.push(()=>{for(const [name,handler] of Object.entries(handlers))el.removeEventListener(name,handler);});
  }
  return()=>{for(const cleanup of cleanups)cleanup();};
 },[play,t]);

 const api=useMemo<MusicApi>(()=>({tracks,status,listError,track,index,playing,buffering,started,current,duration,volume,repeat,error,loadTracks,provideTracks,play,toggle,next,previous,seek,setVolume,cycleRepeat,sample}),
  [tracks,status,listError,track,index,playing,buffering,started,current,duration,volume,repeat,error,loadTracks,provideTracks,play,toggle,next,previous,seek,setVolume,cycleRepeat,sample]);
 return <MusicContext.Provider value={api}>{children}
  <audio ref={corsAudio} crossOrigin="anonymous" preload="metadata" hidden/>
  <audio ref={plainAudio} preload="metadata" hidden/>
  <MusicDock/>
 </MusicContext.Provider>;
}

function TransportIcon({kind}:{kind:"previous"|"next"|"play"|"pause"|"list"}){
 return <svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kind==="play"?<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>:kind==="pause"?<path d="M8 5v14M16 5v14" strokeWidth="3.5"/>:kind==="previous"?<path d="M5 5v14M19 5 8 12l11 7Z"/>:kind==="next"?<path d="M19 5v14M5 5l11 7-11 7Z"/>:<path d="M4 6h16M4 12h10M4 18h7M18 13v6.5M18 19.5a2 2 0 1 1-2-2"/>}</svg>;
}
function RepeatIcon({mode}:{mode:Repeat}){
 return <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4v1M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4v-1"/>{mode==="one"&&<text x="12" y="14.6" textAnchor="middle" fontSize="7" fill="currentColor" stroke="none" fontFamily="system-ui">1</text>}</svg>;
}
function VolumeIcon({volume}:{volume:number}){
 return <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/>{volume===0?<path d="m16 9.5 5 5M21 9.5l-5 5"/>:<>{volume>.05&&<path d="M15.5 9.2a4 4 0 0 1 0 5.6"/>}{volume>.5&&<path d="M18.3 6.6a7.6 7.6 0 0 1 0 10.8"/>}</>}</svg>;
}
/** Three little bars that dance while something plays. */
export function EqBars({active}:{active:boolean}){return <span className={`music-eq${active?" is-active":""}`} aria-hidden="true"><i/><i/><i/></span>;}
function clock(seconds:number){if(!Number.isFinite(seconds)||seconds<0)seconds=0;const minutes=Math.floor(seconds/60);return `${minutes}:${String(Math.floor(seconds%60)).padStart(2,"0")}`;}

/** Ease the spectrum and the record glow using elapsed time so both settle gently on pause. */
function useSoundVisuals(stage:React.RefObject<HTMLDivElement|null>,canvas:React.RefObject<HTMLCanvasElement|null>){
 const {sample,playing}=useMusic();
 const motion=useRef({phase:0,glow:0,bands:new Float32Array(20)});
 useEffect(()=>{
  const el=canvas.current,ctx=el?.getContext("2d"),host=stage.current;if(!el||!ctx)return;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const state=motion.current,points=new Float32Array(state.bands.length);
  let frame=0,last=0,width=0,height=0,ink="",fill:CanvasGradient;
  const setInk=()=>{
   ink=getComputedStyle(el).color;
   fill=ctx.createLinearGradient(0,0,0,height);
   fill.addColorStop(0,ink);fill.addColorStop(1,"transparent");
  };
  const draw=(now:number)=>{
   frame=0;
   if(!width||!height||document.hidden)return;
   const quiet=reduced.matches,dt=last?Math.min(.05,(now-last)/1000):1/60;
   last=now;
   const levels=playing&&!quiet?sample(now):null;
   const energy=levels?.energy??0;
   state.glow=quiet?0:state.glow+(energy-state.glow)*(1-Math.exp(-5*dt));
   host?.style.setProperty("--energy",state.glow.toFixed(3));
   if(!quiet)state.phase+=dt*(2+state.glow*2);
   const middle=height*.56,dx=width/(points.length-1);
   let moving=false;
   for(let i=0;i<points.length;i++){
    const across=i/(points.length-1),edge=Math.abs(2*across-1);
    // Use wider bands toward the outside so one sharp note cannot pull a point out of the curve.
    const bin=Math.floor(38*edge*edge);
    const bytes=levels?.bytes;
    const value=bytes?(bytes[bin]+bytes[bin+1]+bytes[bin+2])/(3*255):0;
    const target=Math.min(1,value*(.8+edge*.6)+(playing ? .12 : 0));
    const delta=target-state.bands[i];
    const band=quiet?0:state.bands[i]+delta*(1-Math.exp(-(delta>0?12:5)*dt));
    state.bands[i]=band;
    if(band>.006)moving=true;
    const envelope=Math.sin(Math.PI*across);
    points[i]=middle-envelope*(Math.sin(across*14-state.phase)*band*height*.42+band*height*.14);
   }

   ctx.clearRect(0,0,width,height);
   ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(0,middle);
   for(let i=1;i<points.length-1;i++){
    ctx.quadraticCurveTo(i*dx,points[i],(i+.5)*dx,(points[i]+points[i+1])/2);
   }
   ctx.lineTo(width,middle);
   ctx.strokeStyle=ink;ctx.globalAlpha=.35+state.glow*.65;ctx.stroke();
   ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.closePath();
   ctx.fillStyle=fill;ctx.globalAlpha=.15+state.glow*.2;ctx.fill();
   ctx.globalAlpha=1;
   if(!quiet&&(playing||moving||state.glow>.006))wake();
  };
  const wake=()=>{if(!frame&&!document.hidden)frame=requestAnimationFrame(draw);};
  const resize=()=>{
   const {width:nextWidth,height:nextHeight}=el.getBoundingClientRect();
   const ratio=Math.min(devicePixelRatio||1,2);
   width=nextWidth;height=nextHeight;
   el.width=Math.round(width*ratio);el.height=Math.round(height*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);
   setInk();wake();
  };
  const theme=new MutationObserver(()=>{setInk();wake();});
  theme.observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
  const sizes=new ResizeObserver(resize);sizes.observe(el);
  reduced.addEventListener("change",wake);
  document.addEventListener("visibilitychange",wake);
  resize();
  return()=>{
   cancelAnimationFrame(frame);sizes.disconnect();theme.disconnect();
   reduced.removeEventListener("change",wake);
   document.removeEventListener("visibilitychange",wake);
  };
 },[sample,playing,stage,canvas]);
}

function MusicPanel(){
 const music=useMusic(),t=useT();
 const stage=useRef<HTMLDivElement>(null),canvas=useRef<HTMLCanvasElement>(null);
 const [scrub,setScrub]=useState<number|null>(null);
 useSoundVisuals(stage,canvas);
 const {tracks,track,index,playing,buffering,current,duration,volume,repeat,error}=music;
 if(!track)return null;
 const isCurrent=music.started,position=scrub??(isCurrent?current:0),total=isCurrent?duration:0;
 const keys=(event:ReactKeyboardEvent)=>{
  const target=event.target as HTMLElement;if(target.closest("input,textarea,a"))return;
  if(event.key===" "||event.key==="k"){if(target.closest("button"))return;event.preventDefault();music.toggle();}
  else if(event.key==="ArrowRight"&&isCurrent){event.preventDefault();music.seek(current+5);}
  else if(event.key==="ArrowLeft"&&isCurrent){event.preventDefault();music.seek(current-5);}
 };
 const repeatLabel=repeat==="all"?t("列表循环","Repeat all"):repeat==="one"?t("单曲循环","Repeat one"):t("顺序播放，不循环","No repeat");
 return <div className={`music-window${playing?" is-playing":""}${buffering?" is-buffering":""}`} onKeyDown={keys}>
  <div className={`record-stage${track.cover?" has-cover":""}`} ref={stage} aria-hidden="true">
   <div className="record-glow"/>
   <div className="record-disc"><div className="record-spin"><span style={track.cover?{"--cover":`url("${track.cover}")`} as React.CSSProperties:undefined}/></div></div>
   {track.cover&&<div className="record-sleeve"><Image src={track.cover} alt="" fill sizes="220px" unoptimized/></div>}
  </div>
  <div className="music-track-copy">
   <p className="music-now" aria-live="polite">{buffering&&isCurrent?t("正在缓冲…","Buffering…"):playing?<><EqBars active/>{t("正在播放","Now playing")}</>:isCurrent?t("已暂停","Paused"):t("唱片已就位","Ready to play")}</p>
   <h3>{track.title}</h3>{track.artist&&<p className="music-artist">{track.artist}</p>}
   <p className="music-description"><LinkedText text={track.description||t("留一点安静，给这段声音。","A little quiet, for this sound.")}/></p>
   <canvas ref={canvas} className="music-spectrum" aria-hidden="true"/>
   <div className="music-progress">
    <span>{clock(position)}</span>
    <input type="range" min={0} max={total||1} step={.1} value={Math.min(position,total||1)} disabled={!total} aria-label={t("播放进度","Playback position")} aria-valuetext={`${clock(position)} / ${clock(total)}`}
     style={{"--progress":`${total?position/total*100:0}%`} as React.CSSProperties}
     onChange={event=>setScrub(Number(event.target.value))} onPointerUp={()=>{if(scrub!==null)music.seek(scrub);setScrub(null);}} onKeyUp={()=>{if(scrub!==null)music.seek(scrub);setScrub(null);}} onBlur={()=>setScrub(null)}/>
    <span>{clock(total)}</span>
   </div>
   <div className="music-transport">
    <button className="music-repeat" data-mode={repeat} onClick={music.cycleRepeat} aria-label={repeatLabel} title={repeatLabel}><RepeatIcon mode={repeat}/></button>
    <div className="music-transport-main">
     <button aria-label={t("上一首","Previous")} disabled={tracks.length<2&&!isCurrent} onClick={music.previous}><TransportIcon kind="previous"/></button>
     <button className="music-play" aria-label={playing?t("暂停","Pause"):t("播放","Play")} onClick={music.toggle}><TransportIcon kind={playing?"pause":"play"}/></button>
     <button aria-label={t("下一首","Next")} disabled={tracks.length<2} onClick={music.next}><TransportIcon kind="next"/></button>
    </div>
    <div className="music-volume"><button type="button" onClick={()=>music.setVolume(volume?0:.85)} aria-label={volume?t("静音","Mute"):t("取消静音","Unmute")} title={t("音量","Volume")}><VolumeIcon volume={volume}/></button>
     <input type="range" min={0} max={1} step={.01} value={volume} onChange={event=>music.setVolume(Number(event.target.value))} aria-label={t("音量","Volume")} style={{"--progress":`${volume*100}%`} as React.CSSProperties}/></div>
   </div>
   {error&&<p role="alert" className="quiet-note music-error">{error}</p>}
  </div>
  {tracks.length>1&&<ol className="music-playlist">{tracks.map((item,at)=><li key={item.slug}><button aria-current={at===index&&isCurrent?"true":undefined} aria-pressed={at===index} onClick={()=>at===index&&isCurrent?music.toggle():music.play(at)}>
   <span>{at===index&&playing?<EqBars active/>:String(at+1).padStart(2,"0")}</span><span>{item.title}{item.artist&&<small>{item.artist}</small>}</span>
  </button></li>)}</ol>}
 </div>;
}

function MusicEmpty({message}:{message?:string}){
 const t=useT();
 return <div className="music-empty"><div className="record-stage" aria-hidden="true"><div className="record-disc"><div className="record-spin"><span/></div></div></div><h3>{t("给下一段旋律，留一个位置。","A place kept for the next melody.")}</h3><p>{message||t("这里还没有公开的音乐。","No music has been shared yet.")}</p></div>;
}
function MusicBody(){
 const {status,track,listError}=useMusic(),t=useT();
 if(status==="idle"||status==="loading")return <p role="status" className="quiet-note">{t("正在打开唱片架…","Opening the record shelf…")}</p>;
 return track?<MusicPanel/>:<MusicEmpty message={listError}/>;
}

/** The music button and its window, used on the home cover. */
export function MusicWindow(){
 const music=useMusic(),t=useT(),[open,setOpen]=useState(false);
 const {loadTracks}=music;
 useEffect(()=>{if(open)loadTracks();},[open,loadTracks]);
 return <><button className="music-trigger" onClick={()=>setOpen(true)} aria-haspopup="dialog" aria-label={t("打开音乐窗口","Open music")}>{t("音乐","Music")}</button>
  {open&&createPortal(<Modal open={open} onClose={()=>setOpen(false)} title={t("听见极夜","Hearing the polar night")} className="music-modal"><MusicBody/></Modal>,document.body)}</>;
}

/** The full player laid into the /music page itself. */
export function MusicPlayer({tracks}:{tracks:PublicTrack[]}){
 const {provideTracks}=useMusic();
 useEffect(()=>{provideTracks(tracks);},[tracks,provideTracks]);
 return <div className="music-inline"><MusicBody/></div>;
}

/** The record in the lower-right corner opens its controls above the launcher. */
function MusicDock(){
 const music=useMusic(),t=useT();
 const dock=useRef<HTMLElement>(null),launcher=useRef<HTMLButtonElement>(null);
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  if(!open)return;
  const outside=(event:PointerEvent)=>{if(!dock.current?.contains(event.target as Node))setOpen(false);};
  const key=(event:KeyboardEvent)=>{
   if(event.key==="Escape"&&!document.querySelector("dialog:modal")){
    setOpen(false);
    if(dock.current?.contains(document.activeElement))launcher.current?.focus();
   }
  };
  window.addEventListener("pointerdown",outside);
  window.addEventListener("keydown",key);
  return()=>{
   window.removeEventListener("pointerdown",outside);
   window.removeEventListener("keydown",key);
  };
 },[open]);
 const {started,track,playing,current,duration,tracks}=music;
 if(!started||!track)return null;
 return <aside ref={dock} className={`music-dock${open?" is-expanded":""}${playing?" is-playing":""}`} aria-label={t("迷你播放器","Mini player")}>
  <button ref={launcher} className="music-dock-disc" aria-label={open?t("收起播放器","Hide player"):t("展开播放器","Show player")} aria-expanded={open} aria-controls="music-dock-panel" onClick={()=>setOpen(value=>!value)} style={{"--progress":`${duration?current/duration*360:0}deg`} as React.CSSProperties}>
   <span className="music-dock-record" style={track.cover?{"--cover":`url("${track.cover}")`} as React.CSSProperties:undefined}/>
  </button>
  <div id="music-dock-panel" className="music-dock-panel" inert={!open}>
   <div className="music-dock-header">
    <div className="music-dock-meta"><strong title={track.title}>{track.title}</strong>{track.artist&&<small>{track.artist}</small>}</div>
    <Link href="/music" className="music-dock-library" aria-label={t("打开唱片架","Open the record shelf")} title={t("唱片架","Record shelf")} onClick={()=>setOpen(false)}><TransportIcon kind="list"/></Link>
   </div>
   <div className="music-dock-controls">
    <button aria-label={t("上一首","Previous")} onClick={music.previous}><TransportIcon kind="previous"/></button>
    <button className="music-dock-play" aria-label={playing?t("暂停","Pause"):t("继续播放","Play")} onClick={music.toggle}><TransportIcon kind={playing?"pause":"play"}/></button>
    <button aria-label={t("下一首","Next")} disabled={tracks.length<2} onClick={music.next}><TransportIcon kind="next"/></button>
   </div>
  </div>
 </aside>;
}
