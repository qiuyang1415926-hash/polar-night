import {isElainaPost} from "@/lib/elaina";
import {PageIntro} from "@/components/page-intro";
import {WritingList} from "@/components/writing-list";
import {getPublishedArticles} from "@/lib/cms/public";
import {getTranslator} from "@/lib/i18n-server";
export const dynamic="force-dynamic";
export async function generateMetadata(){const {t}=await getTranslator();return {title:t("文字之间","Between the Lines")};}
export default async function Writing(){const [{locale,t},all]=await Promise.all([getTranslator(),getPublishedArticles()]);const articles=all.filter(post=>!isElainaPost(post));return <><PageIntro number="01" english="WRITING" title={t("文字之间","Between the lines")} description="A place for passing thoughts to stay a little longer."/>{locale==="en"&&<p className="language-note">Most pieces here are written in Chinese.</p>}<WritingList articles={articles}/><aside className="margin-note">{locale==="en"?<>Writing isn’t about finding an answer to every question.<br/>Sometimes it just makes the question a little clearer.</>:<>写作不是为了给每一个问题找到答案，<br/>有时只是为了让问题更清晰一点。</>}</aside></>;}
