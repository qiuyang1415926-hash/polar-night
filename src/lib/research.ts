import type {ResearchWork} from './cms/documents';
export const researchLayoutSlug='cms-research-layout-v1';
export const experimentSection='cms-research-default-1';
export const ideasSection='cms-research-default-2';
const empty={language:'',code:'',link:''};
export const defaultResearch:ResearchWork[]=[
 {...empty,title:'计算实验',description:'',mode:'section',section:''},
 {...empty,title:'问题与想法',description:'',mode:'section',section:''},
 {...empty,title:'Conway’s Game of Life',description:'A small world, growing from a few simple rules.',mode:'life',section:experimentSection},
 {...empty,title:'局部规则如何产生整体秩序？',description:'从元胞自动机开始，比较不同初始密度下的结构与稳定时间。\n\n下一步：记录种群曲线，观察随机初态对结果的影响。',mode:'note',section:ideasSection},
 {...empty,title:'我们如何感知一张照片的宁静？',description:'把构图、留白与色彩作为观察维度，尝试建立可复用的影像笔记方法。\n\n当前阶段：问题整理，尚未形成研究结论。',mode:'note',section:ideasSection},
];
export type ResearchEntry={slug:string;document:{data:ResearchWork;order:number};addedAt?:string|null};
export function researchAnchor(slug:string){return slug===experimentSection?'life':slug===ideasSection?'ideas':`section-${slug}`;}
export function researchSection(work:ResearchWork){return work.section??(work.mode==='note'?ideasSection:experimentSection);}
export function researchGroups(entries:ResearchEntry[]){
 return entries.filter(entry=>entry.document.data.mode==='section').sort((a,b)=>a.document.order-b.document.order).map(section=>({slug:section.slug,anchor:researchAnchor(section.slug),title:section.document.data.title,description:section.document.data.description,items:entries.filter(entry=>entry.document.data.mode!=='section'&&researchSection(entry.document.data)===section.slug).sort((a,b)=>a.document.order-b.document.order)}));
}
