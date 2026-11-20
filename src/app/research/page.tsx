import {PageIntro} from "@/components/page-intro";
import {ResearchViewer} from "@/components/research-viewer";
import {getPublicResearchGroups} from "@/lib/cms/public-documents";
import {getTranslator} from "@/lib/i18n-server";
import {CosmicLab} from "@/components/lab/cosmic-lab";
export async function generateMetadata(){const {t}=await getTranslator();return {title:t("好奇心实验室","Curiosity Lab")};}
export const dynamic="force-dynamic";
export default async function Research(){const [groups,{t}]=await Promise.all([getPublicResearchGroups(),getTranslator()]);return <><PageIntro number="04" english="Research" title={t("好奇心实验室","Curiosity lab")} description="Follow a question, play with a rule, see what grows."/><CosmicLab/>{groups.length>0&&<nav className="research-index" aria-label={t("趣味栏目目录","Sections")}>{groups.map((group,index)=><a key={group.slug} href={`#${group.anchor}`}>{String(index+1).padStart(2,'0')} {group.title} ↓</a>)}</nav>}{groups.map(group=><section className="section-block research-section" id={group.anchor} key={group.slug}><div className="section-heading"><h2>{group.title}</h2></div>{group.description&&<p className="research-section-description">{group.description}</p>}<div className="research-section-items">{group.items.map(entry=><ResearchViewer key={entry.slug} embedded id={`work-${entry.slug}`} work={entry.document.data}/>)}</div>{!group.items.length&&<p className="quiet-note">A little room for the next idea.</p>}</section>)}{!groups.length&&<div className="studio-empty"><p>A little room for the next idea.</p></div>}</>;}
