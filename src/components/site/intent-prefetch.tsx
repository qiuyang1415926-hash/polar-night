"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { PrefetchOptions } from "next/dist/shared/lib/app-router-context.shared-runtime";

/**
 * Every page here renders per request, and Next.js skips prefetching such routes by default,
 * so a click used to start a server round trip from nothing. This prefetches the full page as soon
 * as a link is hovered, focused or touched — the ~150 ms before the click is usually enough for it
 * to open instantly. One delegated listener covers every internal link on the site.
 */
export function IntentPrefetch() {
  const router = useRouter();
  useEffect(() => {
    const seen = new Map<string, number>();
    const warm = (event: Event) => {
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
      if (!link || link.target === "_blank" || link.hasAttribute("download") || link.dataset.noPrefetch !== undefined) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || /^\/(api|auth|admin)\b/.test(url.pathname) || /\.[a-z0-9]{2,5}$/i.test(url.pathname)) return;
      const key = url.pathname + url.search;
      if (key === location.pathname + location.search) return;
      // A full prefetch stays fresh in the router for 5 minutes (staleTimes.static); asking again sooner is wasted work.
      const now = Date.now();
      if (now - (seen.get(key) ?? 0) < 4 * 60_000) return;
      seen.set(key, now);
      // "full": the default ("auto") skips per-request pages entirely, which every page here is.
      router.prefetch(key, { kind: "full" as PrefetchOptions["kind"] });
    };
    document.addEventListener("pointerover", warm, { passive: true });
    document.addEventListener("focusin", warm);
    document.addEventListener("touchstart", warm, { passive: true });
    return () => { document.removeEventListener("pointerover", warm); document.removeEventListener("focusin", warm); document.removeEventListener("touchstart", warm); };
  }, [router]);
  return null;
}
