import Link from "next/link";
import { getReadingList } from "@/lib/cms/public-documents";
import { translator, type Locale } from "@/lib/i18n";
import { Bookshelf } from "./bookshelf";

/** Home: the bookshelf — everything read or watched lately, newest first. */
export async function ReadingShelf({ locale }: { locale: Locale }) {
  const t = translator(locale), items = (await getReadingList()).filter(item => item.status !== "plan").slice(0, 14);
  return <section className="section-block reading-home" aria-labelledby="reading-title">
    <div className="section-heading"><h2 id="reading-title">{t("书架", "The bookshelf")}</h2><Link href="/reading" className="text-link">{t("全部书单", "The whole list")} ↗</Link></div>
    <Bookshelf items={items} />
  </section>;
}
