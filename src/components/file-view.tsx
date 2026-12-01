"use client";
import { useEffect, useRef, useState } from "react";
import { resourceFormat } from "@/lib/cms/resource-file";
import { useT } from "./locale-provider";

/**
 * An uploaded file, shown where it can be read: a PDF opens right on the page, an HTML page is shown
 * whole, anything else gets a clear download link (Markdown and TXT are already shown as text).
 */
export function FileView({ url, objectPath, title }: { url: string; objectPath: string; title: string }) {
  const t = useT();
  const format = resourceFormat(objectPath);
  if (!format) return null;
  if (format.page) return <PageView url={`${url}/page`} title={title} />;
  if (format.inline) return <figure className="file-view">
    <iframe src={url} title={title} loading="lazy" />
    <figcaption><a className="text-link" href={url} target="_blank" rel="noopener noreferrer">{t("全屏打开 PDF ↗", "Open the PDF full screen ↗")}</a></figcaption>
  </figure>;
  return <p className="file-download"><a className="outline-button" href={url} rel="noopener noreferrer">{t(`下载 ${format.label} 文件 ↓`, `Download the ${format.label} file ↓`)}</a></p>;
}

/**
 * An HTML resource in a sandboxed frame that grows to the page's full height, so it reads as part
 * of the site; its in-page links scroll this page. It opens in the site's current light or dark look.
 */
function PageView({ url, title }: { url: string; title: string }) {
  const t = useT();
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  useEffect(() => {
    // The site's look is only known in the browser, so the frame gets its address here.
    const current = document.documentElement.dataset.theme;
    if (frame.current) frame.current.src = `${url}?embed=1&theme=${current === "dark" || current === "blue" ? "dark" : "light"}`;
    function receive(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow || event.data?.resourcePage !== 1) return;
      const { height: next, top } = event.data as { height?: unknown; top?: unknown };
      if (typeof next === "number" && Number.isFinite(next)) setHeight(Math.min(Math.max(next, 240), 400_000));
      if (typeof top === "number" && Number.isFinite(top) && frame.current) {
        window.scrollTo({ top: frame.current.getBoundingClientRect().top + window.scrollY + top - 24, behavior: "smooth" });
      }
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [url]);
  return <figure className="file-view page-view">
    <figcaption><a className="text-link" href={url} target="_blank" rel="noopener noreferrer">{t("在新页面打开 ↗", "Open as its own page ↗")}</a></figcaption>
    <iframe ref={frame} title={title} sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerPolicy="no-referrer" style={height ? { height } : undefined} />
  </figure>;
}
