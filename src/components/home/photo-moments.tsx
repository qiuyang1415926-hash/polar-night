import Link from "next/link";
import { FadeImage } from "@/components/media/fade-image";
import { formatAdded, sortByAdded, type LibraryItem } from "@/lib/media-library";
import { translator, type Locale } from "@/lib/i18n";

/**
 * "Moments in light": the latest photographs, laid out like a magazine spread — one large frame,
 * two beside it, a quieter row beneath. On phones it becomes a film strip to swipe through.
 * Each frame opens the photo in the image library. The studio can choose the photos (Home →
 * 光影片刻照片, one address per line); otherwise the latest are shown. Fewer than three: no section.
 */
const base = (url: string) => url.split("?")[0];
function choose(items: LibraryItem[], chosen?: string) {
  const library = items.filter(item => item.kind === "photo" && (item.thumbSrc || item.src));
  const picked = (chosen ?? "").split("\n").map(line => line.trim()).filter(Boolean).map((url): LibraryItem | undefined => {
    const found = library.find(item => base(item.src) === base(url) || (item.thumbSrc && base(item.thumbSrc) === base(url)));
    // An address from outside the library is shown as it is (only library photos open in the viewer).
    return found ?? (/^(https:\/\/|\/)/.test(url) ? { id: url, kind: "photo", src: url, title: "", alt: "", note: "", addedAt: null } : undefined);
  }).filter((item): item is LibraryItem => Boolean(item));
  return (picked.length >= 3 ? picked : sortByAdded(library, "newest")).slice(0, 6);
}
export function PhotoMoments({ items, chosen, locale }: { items: LibraryItem[]; chosen?: string; locale: Locale }) {
  const t = translator(locale);
  const photos = choose(items, chosen);
  if (photos.length < 3) return null;
  return <section className="section-block photo-moments" aria-labelledby="photo-moments-title">
    <div className="section-heading">
      <h2 id="photo-moments-title">{t("光影片刻", "Moments in light")}</h2>
      <p className="section-aside">{t("几帧值得停留的画面", "A few frames worth lingering on")} · <Link href="/aesthetics?view=all" className="text-link">{t("全部影像", "All photographs")} ↗</Link></p>
    </div>
    <div className="moments-grid" data-count={photos.length}>
      {photos.map((photo, i) => {
        const place = photo.location?.label, date = formatAdded(photo.addedAt, locale);
        const inLibrary = items.some(item => item.id === photo.id);
        return <Link key={photo.id} href={inLibrary ? `/aesthetics?view=all&item=${encodeURIComponent(photo.id)}` : "/aesthetics?view=all"} className={`moment moment-${i}`} aria-label={photo.title ? t(`查看：${photo.title}`, `View: ${photo.title}`) : t("查看影像", "View photographs")}>
          <FadeImage src={photo.thumbSrc ?? photo.src} alt={photo.alt || photo.title} fill sizes={i === 0 ? "(max-width:760px) 80vw, 640px" : "(max-width:760px) 80vw, 420px"} />
          <span className="moment-caption">
            <span className="moment-index">{String(i + 1).padStart(2, "0")}</span>
            {photo.title && <span className="moment-title">{photo.title}</span>}
            {(place || date) && <span className="moment-meta">{[place, date].filter(Boolean).join(" · ")}</span>}
          </span>
        </Link>;
      })}
    </div>
  </section>;
}
