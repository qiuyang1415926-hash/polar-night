import {isElainaPost} from "@/lib/elaina";
import {PageIntro} from "@/components/page-intro";
import {WritingList} from "@/components/writing-list";
import {getPublishedArticles} from "@/lib/cms/public";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t("文字之间","Between the Lines")};}
export default async function Writing({params}:{params:LangParams}){const [{t},all]=await Promise.all([getTranslator(params),getPublishedArticles()]);const articles=all.filter(post=>!isElainaPost(post));return <><PageIntro number="01" english="WRITING" title={t("文字之间","Between the lines")}/><WritingList articles={articles}/></>;}
