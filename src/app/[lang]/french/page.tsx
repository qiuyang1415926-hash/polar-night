import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { FrenchJourney } from "@/components/french/french-journey";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t("另一种语言 — Bonjour 法语手记","Another Language — Bonjour French Notebook")};}
/** The French course: part of the Lab, with its own page because it is long. */
export default async function French({params}:{params:LangParams}) {
  const {t}=await getTranslator(params);
  return <><nav className="lab-back" aria-label={t("位置","Where you are")}><Link href="/research" prefetch>← {t("趣味","Lab")}</Link><span aria-hidden="true">/</span><span>{t("法语课","French course")}</span></nav><PageIntro english="FRENCH" title={t("另一种语言","Another language")}  /><FrenchJourney /></>;
}
