import { PageIntro } from "@/components/page-intro";
import { ReadingLibrary } from "@/components/reading/reading-library";
import { getReadingList } from "@/lib/cms/public-documents";
import { isStory } from "@/lib/cms/documents";
import { getTranslator } from "@/lib/i18n-server";
export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getTranslator(); return { title: t("书架", "The Shelf") }; }
export default async function Reading() {
  const [{ t }, items] = await Promise.all([getTranslator(), getReadingList()]);
  return <><PageIntro number="✦" english="READING" title={t("书架", "The shelf")} description={t("最近读过、正在读、想要读的书与文章，和一两句为什么值得。", "Books and pieces read lately, in progress or waiting — and a line or two on why they're worth it.")} /><ReadingLibrary items={items.filter(item => !isStory(item.type))} /></>;
}
