import Link from "next/link";
import { getTranslator } from "@/lib/i18n-server";
import { siteName } from "@/lib/i18n";
export async function SiteFooter(){
  const {locale,t}=await getTranslator();
  return <footer className="minimal-footer"><small>© {new Date().getFullYear()} {siteName[locale]}</small><Link className="credits-link" href="/credits">{t("影像鸣谢","Image credits")}</Link><a className="back-to-top" href="#main-content" aria-label={t("回到顶部","Back to top")}><span aria-hidden="true">↑</span></a></footer>;
}
