import Link from "next/link";
import {getDailyNotes} from "@/lib/cms/public-documents";
import {ArticleBody} from "@/components/article-body";
export const dynamic='force-dynamic';export const metadata={title:'每日随记'};
export default async function Journal({searchParams}:{searchParams:Promise<{date?:string}>}){const {date}=await searchParams;const all=await getDailyNotes();const notes=date?all.filter(note=>note.date===date):all;return <section className="journal-page"><Link href="/#calendar" className="text-link">← 返回日历</Link><h1>每日随记</h1>{date&&<p className="quiet-note">{date} · <Link href="/journal">查看全部日期 ↗</Link></p>}{notes.map(note=><article key={note.slug} id={note.slug}><p className="eyebrow">{note.date}</p><h2>{note.title}</h2><ArticleBody body={note.body}/></article>)}{!notes.length&&<p className="quiet-note">这段日子还没有公开的随记。</p>}</section>;}
