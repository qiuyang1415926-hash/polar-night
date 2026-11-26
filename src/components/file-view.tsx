"use client";
import { resourceFormat } from "@/lib/cms/resource-file";
import { useT } from "./locale-provider";

/**
 * An uploaded file, shown where it can be read: a PDF opens right on the page,
 * anything else gets a clear download link (Markdown and TXT are already shown as text).
 */
export function FileView({ url, objectPath, title }: { url: string; objectPath: string; title: string }) {
  const t = useT();
  const format = resourceFormat(objectPath);
  if (!format) return null;
  if (format.inline) return <figure className="file-view">
    <iframe src={url} title={title} loading="lazy" />
    <figcaption><a className="text-link" href={url} target="_blank" rel="noopener noreferrer">{t("全屏打开 PDF ↗", "Open the PDF full screen ↗")}</a></figcaption>
  </figure>;
  return <p className="file-download"><a className="outline-button" href={url} rel="noopener noreferrer">{t(`下载 ${format.label} 文件 ↓`, `Download the ${format.label} file ↓`)}</a></p>;
}
