import Link from "next/link";
import { getReadingList } from "@/lib/cms/public-documents";
import { isStory } from "@/lib/cms/documents";
import { translator, type Locale } from "@/lib/i18n";
import { ReadingCard } from "./reading-card";

/** Home: the latest few books and pieces, on a shelf that scrolls sideways. */
export async function ReadingShelf({ locale }: { locale: Locale }) {
  const t = translator(locale), items = (await getReadingList()).filter(item => !isStory(item.type));
  // Visitors never see an empty shelf; it appears with the first book.
  if (!items.length) return null;
  const quote = items.find(item => item.quote);
  return <section className="section-block reading-home" aria-labelledby="reading-title">
    <div className="section-heading"><h2 id="reading-title">{t("最近在读", "Reading lately")}</h2><Link href="/reading" className="text-link">{t("整面书架", "The whole shelf")} ↗</Link></div>
    <div className="reading-shelf" data-lenis-prevent>{items.slice(0, 8).map(item => <ReadingCard key={item.slug} item={item} locale={locale} />)}</div>
    {quote && <figure className="reading-pull"><blockquote>{quote.quote}</blockquote><figcaption>— {quote.author ? `${quote.author}，` : ""}{t(`《${quote.title}》`, `“${quote.title}”`)}</figcaption></figure>}
  </section>;
}
