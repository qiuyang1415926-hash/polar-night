import type {HomeContent} from "@/lib/home";
import {Term} from "./site/term";
export function HomeIntroduction({content}:{content:HomeContent}){return <section className="home-introduction"><div className="home-space-orbit" aria-hidden="true"><span/><div className="home-orbit-satellite"><i/></div></div><div><h2>{content.spaceTitle}</h2><div className="home-polar-terms"><Term name="极夜"/><Term name="极光"/></div>{content.spaceBody.split(/\n\s*\n/).map((text,index)=><p key={index}>{text}</p>)}</div></section>;}
