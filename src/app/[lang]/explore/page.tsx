import { getSiteIndex } from "@/lib/cms/site-index";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
import { toSkyItems } from "@/lib/explore";
import { PageIntro } from "@/components/page-intro";
import { NightIndex } from "@/components/explore/night-index";
export async function generateMetadata({params}:{params:LangParams}) { const { t } = await getTranslator(params); return { title: t("星空漫游", "Wander the Sky") }; }
export default async function Explore({params}:{params:LangParams}) {
  const [{ t }, index] = await Promise.all([getTranslator(params), getSiteIndex()]);
  return <><PageIntro number="✦" english="EXPLORE" title={t("星空漫游", "Wander the sky")} description={t("这里的每一颗星，都是留在这个空间里的一样东西。同类的连成星座，越新的越亮。", "Every star here is something left in this space. Kindred things form constellations; the newest shine brightest.")} /><NightIndex items={toSkyItems(index)} /></>;
}
