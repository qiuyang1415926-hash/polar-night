import Image from "next/image";
import {auroraScenes} from "@/lib/aurora";
import {blueHourScenes} from "@/lib/bluehour";
import {bodies} from "@/lib/celestial";
import {sceneNames,wallpaperSrc,wallpapers} from "@/lib/wallpapers";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t("影像鸣谢","Image Credits")};}
export default async function Credits({params}:{params:LangParams}){
 const {locale,t}=await getTranslator(params);
 const groups=[
  {title:t("首页壁纸","Home wallpapers"),note:t("首页封面轮换的银河、极光与伊斯坦布尔蓝调，已缩放并统一调色。","The Milky Way, aurora and Istanbul blue-hour photographs on the home cover, resized and colour-graded to one tone."),items:wallpapers.map(item=>({src:wallpaperSrc(item),place:locale==="en"?`${sceneNames[item.scene].en} · ${item.place}`:`${sceneNames[item.scene].zh} · ${item.placeZh}`,author:item.author,authorUrl:item.source,license:item.license,licenseUrl:item.licenseUrl,source:item.source}))},{title:t("蓝调时刻","Blue hour"),note:t("“蓝调”外观中轮换的实拍照片，已缩放至 1920 像素宽，并叠加明暗处理。","Photographs used in the Blue hour theme, resized to 1920 px and shaded."),items:blueHourScenes.map(scene=>({src:scene.src,place:locale==="en"?scene.placeEn:scene.place,author:scene.author,authorUrl:scene.source,license:scene.license,licenseUrl:scene.licenseUrl,source:scene.source}))},
  {title:t("星体","Celestial bodies"),note:t("信箱明信片邮票上的太阳系星体，已抠出透明背景、统一调色并缩放。","The solar-system bodies on the mailbox stamps, cut out on a transparent sky, colour-graded to one tone and resized."),items:bodies.map(body=>({src:body.src,place:locale==="en"?`${body.name} · ${body.credit}`:`${body.nameZh} · ${body.credit}`,author:body.author,authorUrl:body.source,license:body.license,licenseUrl:body.licenseUrl,source:body.source}))},
  {title:t("极光","Aurora"),note:t("这些极光照片按各自的共享许可收录于此，已缩放至 1280 像素宽。","These aurora photographs are included under their own licences, resized to 1280 px."),items:auroraScenes},
 ];
 return <section className="image-credits"><header><h1>{t("影像鸣谢","Image credits")}</h1><p>{t("感谢这些摄影师，把天色留在了照片里。","Thanks to the photographers who kept these skies.")}</p></header>
  {groups.map(group=><section key={group.title} className="credit-group"><h2 className="credit-group-title">{group.title}</h2><p className="credit-note">{group.note}</p><div>{group.items.map(scene=><article key={scene.src}><a className="credit-preview" href={scene.source} target="_blank" rel="noopener noreferrer"><Image unoptimized src={scene.src} alt={scene.place} width={320} height={200}/></a><div><h2>{scene.place}</h2><p>© <a href={scene.authorUrl} target="_blank" rel="noopener noreferrer">{scene.author}</a></p><div className="credit-links"><a href={scene.source} target="_blank" rel="noopener noreferrer">{t("原始照片","Original photo")}</a><a href={scene.licenseUrl} target="_blank" rel="noopener noreferrer">{scene.license}</a></div></div></article>)}</div></section>)}
  <p className="credit-note">{t("按 CC BY-SA 许可的照片，其缩放版本同样以对应的 CC BY-SA 许可提供。","Resized versions of CC BY-SA photographs are shared under the same CC BY-SA licence.")}</p>
 </section>;
}
