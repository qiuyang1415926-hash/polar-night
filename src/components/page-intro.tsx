import { SplitTitle } from "./split-title";
import { IntroMotif } from "./intro-motif";
const sentence=(value:string)=>value?value.charAt(0).toUpperCase()+value.slice(1).toLowerCase():value;
export function PageIntro({ number, english, title, description }: { number: string; english: string; title: string; description: string }) { return <section className="page-intro"><IntroMotif section={english}/><p className="eyebrow">{number}{english?` / ${sentence(english)}`:""}</p><h1 aria-label={title}><SplitTitle text={title}/><span className="title-dot" aria-hidden="true">.</span></h1><p className="intro-description">{description}</p></section>; }
