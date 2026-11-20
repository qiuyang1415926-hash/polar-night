import Link from "next/link";
import { getTranslator } from "@/lib/i18n-server";
import { siteName } from "@/lib/i18n";
import { OrbitClock } from "./site/orbit-clock";
export async function SiteFooter(){
  const {locale,t}=await getTranslator();
  return <footer className="minimal-footer"><OrbitClock locale={locale} now={new Date()}/><small>© {new Date().getFullYear()} {siteName[locale]}</small><nav className="footer-links" aria-label={t("页脚","Footer")}><Link href="/explore">{t("星空漫游","Wander")}</Link><Link href="/cosmos">{t("宇宙坐标","Cosmos")}</Link><a href="/random" rel="nofollow">{t("随机一处","Somewhere random")}</a><Link className="footer-credit" href="/credits" aria-label={t("影像鸣谢","Image credits")} title={t("影像鸣谢","Image credits")}>©</Link></nav><a className="back-to-top" href="#main-content" aria-label={t("回到顶部","Back to top")}><span aria-hidden="true">↑</span></a></footer>;
}
