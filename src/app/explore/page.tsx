import { getSiteIndex } from "@/lib/cms/site-index";
import { getTranslator } from "@/lib/i18n-server";
import { toSkyItems } from "@/lib/explore";
import { PageIntro } from "@/components/page-intro";
import { NightIndex } from "@/components/explore/night-index";
export const dynamic = "force-dynamic";
export async function generateMetadata() { const { t } = await getTranslator(); return { title: t("星空漫游", "Wander the Sky") }; }
export default async function Explore() {
  const [{ t }, index] = await Promise.all([getTranslator(), getSiteIndex()]);
  return <><PageIntro number="✦" english="EXPLORE" title={t("星空漫游", "Wander the sky")} description={t("这里的每一颗星，都是留在这个空间里的一样东西。同类的连成星座，越新的越亮。", "Every star here is something left in this space. Kindred things form constellations; the newest shine brightest.")} /><NightIndex items={toSkyItems(index)} /></>;
}
