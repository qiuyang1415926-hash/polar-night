import { PageIntro } from "@/components/page-intro";
import { FrenchJourney } from "@/components/french/french-journey";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t("另一种语言 — Bonjour 法语手记","Another Language — Bonjour French Notebook")};}
export default async function French({params}:{params:LangParams}) {
  const {t}=await getTranslator(params);
  return <><PageIntro number="03" english="FRENCH" title={t("另一种语言","Another language")}  /><FrenchJourney /></>;
}
