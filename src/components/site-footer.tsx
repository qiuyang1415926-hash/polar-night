import { translator, type Locale } from "@/lib/i18n";
import { OrbitClock } from "./site/orbit-clock";
export function SiteFooter({locale}:{locale:Locale}){
  const t=translator(locale);
  return <footer className="minimal-footer"><OrbitClock locale={locale} now={new Date()}/><a className="back-to-top" href="#main-content" aria-label={t("回到顶部","Back to top")}><span aria-hidden="true">↑</span></a></footer>;
}
