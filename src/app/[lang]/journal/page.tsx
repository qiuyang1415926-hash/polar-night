import Link from "next/link";
import {Suspense} from "react";
import {getDailyNotes} from "@/lib/cms/public-documents";
import {ArticleBody} from "@/components/article-body";
import {JournalFilter} from "@/components/journal/journal-filter";
import {getTranslator,type LangParams} from "@/lib/i18n-server";
export async function generateMetadata({params}:{params:LangParams}){const {t}=await getTranslator(params);return {title:t('每日随记','Journal')};}
export default async function Journal({params}:{params:LangParams}){const [notes,{t}]=await Promise.all([getDailyNotes(),getTranslator(params)]);return <section className="journal-page"><Link href="/#calendar" className="text-link">{t('← 返回日历','← Back to the calendar')}</Link><h1>{t('每日随记','Journal')}</h1><Suspense fallback={null}><JournalFilter dates={notes.map(note=>note.date)}/></Suspense>{notes.map(note=><article key={note.slug} id={note.slug} data-date={note.date}><p className="eyebrow">{note.date}</p><h2>{note.title}</h2><ArticleBody body={note.body}/></article>)}{!notes.length&&<p className="quiet-note">{t('这段日子还没有公开的随记。','No journal notes have been shared for these days.')}</p>}</section>;}
