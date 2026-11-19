import Link from "next/link";
import {getDailyNotes} from "@/lib/cms/public-documents";
import {ArticleBody} from "@/components/article-body";
import {getTranslator} from "@/lib/i18n-server";
export const dynamic='force-dynamic';export async function generateMetadata(){const {t}=await getTranslator();return {title:t('每日随记','Journal')};}
export default async function Journal({searchParams}:{searchParams:Promise<{date?:string}>}){const {date}=await searchParams;const [all,{t}]=await Promise.all([getDailyNotes(),getTranslator()]);const notes=date?all.filter(note=>note.date===date):all;return <section className="journal-page"><Link href="/#calendar" className="text-link">{t('← 返回日历','← Back to the calendar')}</Link><h1>{t('每日随记','Journal')}</h1>{date&&<p className="quiet-note">{date} · <Link href="/journal">{t('查看全部日期 ↗','All dates ↗')}</Link></p>}{notes.map(note=><article key={note.slug} id={note.slug}><p className="eyebrow">{note.date}</p><h2>{note.title}</h2><ArticleBody body={note.body}/></article>)}{!notes.length&&<p className="quiet-note">{t('这段日子还没有公开的随记。','No journal notes have been shared for these days.')}</p>}</section>;}
