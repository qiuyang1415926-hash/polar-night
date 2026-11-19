import Link from "next/link";
import { getTranslator } from "@/lib/i18n-server";
export default async function NotFound() { const {locale,t}=await getTranslator(); return <section className="signin-page not-found"><p className="eyebrow">404 / A SMALL DETOUR</p><h1>{locale==="en"?<>This path<br />hasn’t been written yet.</>:<>这条小径，<br />还没有被写下。</>}</h1><p>{t("页面不存在，或已经移至别处。","The page doesn’t exist, or it has moved somewhere else.")}</p><Link href="/" className="text-link">{t("回到首页 ↗","Back home ↗")}</Link></section>; }
