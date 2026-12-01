import {PageIntro} from "@/components/page-intro";
import {ResearchViewer} from "@/components/research-viewer";
import {getPublicResearchGroups} from "@/lib/cms/public-documents";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
import {CosmicLab} from "@/components/lab/cosmic-lab";
import {Poetry} from "@/components/lab/poetry";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t("好奇心实验室","Curiosity Lab")};}
export default async function Research({params}:{params:LangParams}){const [groups,{t}]=await Promise.all([getPublicResearchGroups(),getTranslator(params)]);return <><PageIntro number="04" english="Research" title={t("好奇心实验室","Curiosity lab")}/><CosmicLab/><Poetry/>{groups.length>0&&<nav className="research-index" aria-label={t("趣味栏目目录","Sections")}>{groups.map((group,index)=><a key={group.slug} href={`#${group.anchor}`}>{String(index+1).padStart(2,'0')} {group.title} ↓</a>)}</nav>}{groups.map(group=><section className="section-block research-section" id={group.anchor} key={group.slug}><div className="section-heading"><h2>{group.title}</h2></div>{group.description&&<p className="research-section-description">{group.description}</p>}<div className="research-section-items">{group.items.map(entry=><ResearchViewer key={entry.slug} embedded id={`work-${entry.slug}`} work={entry.document.data}/>)}</div></section>)}{!groups.length&&<div className="studio-empty"><p>{t("还没有内容。","Nothing here yet.")}</p></div>}</>;}
