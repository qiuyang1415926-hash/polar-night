import { PageIntro } from "@/components/page-intro";
import { FrenchJourney } from "@/components/french/french-journey";
import { getTranslator } from "@/lib/i18n-server";
export async function generateMetadata(){const {t}=await getTranslator();return {title:t("另一种语言 — Bonjour 法语手记","Another Language — Bonjour French Notebook")};}
export default async function French() {
  const {t}=await getTranslator();
  return <><PageIntro number="03" english="FRENCH" title={t("另一种语言","Another language")} description={t("在一个词、一句问候里，认识世界的另一种表达。这里是可以反复回来、慢慢学习的法语手记。","In a single word or greeting, another way of putting the world. A French notebook to come back to, and learn from slowly.")} /><FrenchJourney /></>;
}
