import {PageIntro} from "@/components/page-intro";
import {ResearchViewer} from "@/components/research-viewer";
import {getPublicResearchGroups} from "@/lib/cms/public-documents";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
import {CosmicLab} from "@/components/lab/cosmic-lab";
import {Poetry} from "@/components/lab/poetry";
import {LabDoors,type LabDoor} from "@/components/lab/lab-doors";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t("好奇心实验室","Curiosity Lab")};}
/**
 * The Lab: first a card for everything in it (the French course included, which has its own page),
 * each saying what you do there; then the things themselves, in the same order.
 */
export default async function Research({params}:{params:LangParams}){
 const [groups,{t}]=await Promise.all([getPublicResearchGroups(),getTranslator(params)]);
 const doors:LabDoor[]=[
  {id:"french",href:"/french",symbol:"Fr",title:["法语课","French course"],how:["25 节小课：读对话、听发音、做练习，进度只存在你的浏览器里。","25 short lessons: read, listen and practise. Progress stays in your browser."],action:["开始学","Start"]},
  {id:"workbench",href:"#workbench",symbol:"∞",title:["宇宙实验台","Cosmic workbench"],how:["四个实时模拟：拖动发射行星，移动指针引导鸟群。","Four live simulations: drag to launch planets, steer a flock with your pointer."],action:["去玩","Play"]},
  {id:"poetry",href:"#poetry",symbol:"诗",title:["会写诗的程序","A poet in C"],how:["点「写一句」，一个 C 程序替你写一行诗。","Press “Write a line” and a small C program writes one."],action:["试试","Try it"]},
  ...groups.map(group=>({id:group.slug,href:`#${group.anchor}`,symbol:group.anchor==="life"?"◎":group.anchor==="ideas"?"?":"✦",title:[group.title,group.title] as [string,string],
   how:(group.anchor==="life"?["点格子画出细胞，按开始，看它们自己演化。","Click cells to draw, press start, and watch them evolve."]:[group.description.split("\n")[0]||`${group.items.length} 篇笔记与作品`,group.description.split("\n")[0]||`${group.items.length} notes and pieces`]) as [string,string],
   action:(group.anchor==="life"?["去玩","Play"]:["去看看","Have a look"]) as [string,string],
   meta:group.anchor==="life"?undefined:[`${group.items.length} 项`,`${group.items.length} item${group.items.length===1?"":"s"}`] as [string,string]})),
 ];
 return <><PageIntro number="03" english="Research" title={t("好奇心实验室","Curiosity lab")}/>
  <LabDoors doors={doors}/>
  <CosmicLab/><Poetry/>
  {groups.map(group=><section className="section-block research-section" id={group.anchor} key={group.slug}><div className="section-heading"><h2>{group.title}</h2></div>{group.description&&<p className="research-section-description">{group.description}</p>}<div className="research-section-items">{group.items.map(entry=><ResearchViewer key={entry.slug} embedded id={`work-${entry.slug}`} work={entry.document.data}/>)}</div></section>)}
 </>;
}
