import { getSiteIndex } from "@/lib/cms/site-index";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
import { toSkyItems } from "@/lib/explore";
import { PageIntro } from "@/components/page-intro";
import { NightIndex } from "@/components/explore/night-index";
export async function generateMetadata({params}:{params:LangParams}) { const { t } = await getTranslator(params); return { title: t("星空漫游", "Wander the Sky") }; }
export default async function Explore({params}:{params:LangParams}) {
  const [{ t }, index] = await Promise.all([getTranslator(params), getSiteIndex()]);
  return <><PageIntro number="✦" english="EXPLORE" title={t("星空漫游", "Wander the sky")} description={t("每颗星是一样内容，越新越亮。", "Each star is something here; the newest shine brightest.")} /><NightIndex items={toSkyItems(index)} /></>;
}
