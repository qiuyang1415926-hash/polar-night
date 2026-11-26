import Link from "next/link";
import { SpaceIdentity } from "@/components/space-identity";
import { DailyQuestion } from "@/components/about/daily-question";
import { beijingDay } from "@/lib/daily-question";
import { getPublicProfile } from "@/lib/cms/public-documents";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t("关于这个空间","About this space"),description:t("在文字、影像与好奇心之间，认识这个空间与它的主人。","Meet this space, and the person behind it, through words, images and curiosity.")};}
export default async function About({params}:{params:LangParams}){const [profile,{locale,t}]=await Promise.all([getPublicProfile(),getTranslator(params)]);return <><div className="about-back"><Link className="text-link" href="/">{t("← 返回首页","← Home")}</Link></div>{profile?<SpaceIdentity profile={profile} locale={locale} aside={<DailyQuestion day={beijingDay()}/>}/>:<section className="signin-page"><h1>{t("介绍还在整理。","Coming soon.")}</h1><Link href="/aesthetics" className="text-link">{t("看看影像 ↗","See the images ↗")}</Link></section>}<p className="about-credits"><Link className="text-link" href="/credits">{t("影像鸣谢","Image credits")}</Link></p></>;}
