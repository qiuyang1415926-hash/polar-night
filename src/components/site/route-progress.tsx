"use client";
import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

/**
 * A hairline across the top while a page is on its way. The previous page stays put until the
 * next one is ready (no skeleton flash), so this line is the only sign a click registered.
 */
export function RouteProgress() {
  const pathname = usePathname(), search = useSearchParams();
  const bar = useRef<HTMLDivElement>(null), timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    const start = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      bar.current?.setAttribute("data-state", "loading");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => bar.current?.setAttribute("data-state", "done"), 12000);
    };
    document.addEventListener("click", start);
    return () => document.removeEventListener("click", start);
  }, []);
  useEffect(() => {
    const node = bar.current;
    if (node?.dataset.state === "loading") node.setAttribute("data-state", "done");
    if (timer.current) clearTimeout(timer.current);
  }, [pathname, search]);
  return <div ref={bar} className="route-progress" aria-hidden="true" onTransitionEnd={event => { if (event.propertyName === "opacity" && event.currentTarget.dataset.state === "done") event.currentTarget.removeAttribute("data-state"); }} />;
}
