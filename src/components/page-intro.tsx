import { SplitTitle } from "./split-title";
import { IntroMotif } from "./intro-motif";
export function PageIntro({ english, title, description }: { number?: string; english: string; title: string; description?: string }) { return <section className="page-intro"><IntroMotif section={english}/><h1 aria-label={title}><SplitTitle text={title}/><span className="title-dot" aria-hidden="true">.</span></h1>{description&&<p className="intro-description">{description}</p>}</section>; }
