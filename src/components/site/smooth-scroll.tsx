"use client";
import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Page scrolling is the browser's own. It used to be eased in JavaScript (Lenis), which put every
 * scroll frame on the main thread: whenever a photo decoded or a canvas drew, the page stuttered.
 * Native scrolling runs on the compositor thread and stays smooth whatever the page is doing, and
 * trackpads and phones already glide on their own. Anchor links still glide (scroll-behavior: smooth).
 */
export function SmoothScroll() {
  return <ScrollReset />;
}

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Every new page opens at its top. Next.js only scrolls when the new page is out of view; after a long
 * page scrolled to the bottom, a shorter page's end is still in view, so it used to open at its bottom.
 * Back and forward keep their remembered position, and links to an #anchor still land on it.
 */
function ScrollReset() {
  const pathname = usePathname(), previous = useRef(pathname), history = useRef(false);
  useEffect(() => {
    const mark = () => { history.current = true; };
    addEventListener("popstate", mark);
    return () => removeEventListener("popstate", mark);
  }, []);
  useIsomorphicLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (history.current) { history.current = false; return; }
    if (location.hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}
