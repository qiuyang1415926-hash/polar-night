import type {LinkCard} from "@/lib/cms/documents";
import {linkSource} from "@/lib/links";
import {LinkedText} from "./linked-text";
const githubMark=<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>;
/** Websites and GitHub projects, each with the author's note beside it. Used on /resources and in the studio preview. */
export function LinkShelf({links}:{links:(LinkCard&{slug?:string})[]}){
 return <div className="link-shelf">{links.map((link,index)=>{const source=linkSource(link.url);return <article className="link-card" key={link.slug??`${link.url}-${index}`}>
  <a className="link-card-target" href={link.url} target="_blank" rel="noopener noreferrer">
   <span className={`link-card-badge${source.github?" is-github":""}`} aria-hidden="true">{source.github?githubMark:Array.from(link.title.trim()||source.host)[0]?.toUpperCase()}</span>
   <span className="link-card-name"><strong>{link.title}</strong><small>{source.github?[source.owner,source.repo].filter(Boolean).join(" / "):source.host}</small></span>
   <span className="link-card-arrow" aria-hidden="true">↗</span>
  </a>
  <div className="link-card-note">{link.tag&&<span className="link-card-tag">{link.tag}</span>}{link.note.split(/\n\s*\n/).map(paragraph=>paragraph.trim()).filter(Boolean).map((paragraph,i)=><p key={i}><LinkedText text={paragraph}/></p>)}</div>
 </article>;})}</div>;
}
