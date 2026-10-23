import {isDirectVideo} from "@/lib/video-url";
import type { Video } from "@/lib/media";
export function VideoGallery({videos}:{videos:Video[]}) {
  return <>{videos.map((video,index)=><figure className="film-study" key={video.src}>
    {isDirectVideo(video.src)?<video controls playsInline preload="metadata" poster={video.poster} aria-label={video.title}><source src={video.src} type={new URL(video.src,"https://local.invalid").pathname.toLowerCase().endsWith(".webm")?"video/webm":"video/mp4"}/>{video.captions && <track kind="captions" src={video.captions} srcLang="zh" label="中文字幕" default/>}你的浏览器不支持视频播放。<a href={video.src}>下载短片</a></video>:<a className="outline-button external-video" href={video.src} target="_blank" rel="noopener noreferrer">打开视频 ↗</a>}
    <figcaption><div><span className="eyebrow">FILM NOTES / {String(index+1).padStart(3,"0")}{video.example ? " · 示例短片" : ""}</span><h3>{video.title}</h3><p>{video.description}{video.example ? " · 示例素材，不代表个人作品" : ""}</p></div>{video.source && <a href={video.source} target="_blank" rel="noopener noreferrer">{video.sourceLabel ?? "素材来源"} ↗</a>}</figcaption>
  </figure>)}</>;
}
