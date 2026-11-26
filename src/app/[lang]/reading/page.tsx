import { PageIntro } from "@/components/page-intro";
import { ReadingLibrary } from "@/components/reading/reading-library";
import { getReadingList } from "@/lib/cms/public-documents";
import { isStory } from "@/lib/cms/documents";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}) { const { t } = await getTranslator(params); return { title: t("书架", "The Shelf") }; }
export default async function Reading({params}:{params:LangParams}) {
  const [{ t }, items] = await Promise.all([getTranslator(params), getReadingList()]);
  return <><PageIntro number="✦" english="READING" title={t("书架", "The shelf")}  /><ReadingLibrary items={items.filter(item => !isStory(item.type))} /></>;
}
