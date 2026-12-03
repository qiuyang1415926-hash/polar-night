export const RESOURCE_LIMIT = 50 * 1024 * 1024;
/** @deprecated kept for older imports; every format shares RESOURCE_LIMIT. */
export const PDF_LIMIT = RESOURCE_LIMIT;

type Signature = "pdf" | "zip" | "ole" | "rtf" | "text";
/** inline: the browser shows it as is (PDF). page: a web page, shown sandboxed through /api/resources/[slug]/page. */
type Format = { label: string; mime: string; signature: Signature; inline?: boolean; page?: boolean };

/** What the library accepts. The extension picks the format; the file's own bytes must agree. */
export const resourceFormats: Record<string, Format> = {
  pdf: { label: "PDF", mime: "application/pdf", signature: "pdf", inline: true },
  docx: { label: "Word", mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", signature: "zip" },
  doc: { label: "Word", mime: "application/msword", signature: "ole" },
  pptx: { label: "PowerPoint", mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation", signature: "zip" },
  ppt: { label: "PowerPoint", mime: "application/vnd.ms-powerpoint", signature: "ole" },
  xlsx: { label: "Excel", mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", signature: "zip" },
  xls: { label: "Excel", mime: "application/vnd.ms-excel", signature: "ole" },
  odt: { label: "OpenDocument", mime: "application/vnd.oasis.opendocument.text", signature: "zip" },
  odp: { label: "OpenDocument", mime: "application/vnd.oasis.opendocument.presentation", signature: "zip" },
  ods: { label: "OpenDocument", mime: "application/vnd.oasis.opendocument.spreadsheet", signature: "zip" },
  rtf: { label: "RTF", mime: "application/rtf", signature: "rtf" },
  epub: { label: "EPUB", mime: "application/epub+zip", signature: "zip" },
  zip: { label: "ZIP", mime: "application/zip", signature: "zip" },
  tex: { label: "LaTeX", mime: "application/x-tex", signature: "text" },
  bib: { label: "BibTeX", mime: "application/x-bibtex", signature: "text" },
  md: { label: "Markdown", mime: "text/markdown", signature: "text" },
  txt: { label: "TXT", mime: "text/plain", signature: "text" },
  csv: { label: "CSV", mime: "text/csv", signature: "text" },
  // Stored as plain text on purpose: storage never serves it as a live page. Only the site's own
  // route renders it, as text/html under a sandbox CSP, so its scripts never touch the site.
  html: { label: "HTML", mime: "text/plain", signature: "text", page: true },
  htm: { label: "HTML", mime: "text/plain", signature: "text", page: true },
};

const extensions = Object.keys(resourceFormats);
export const resourceAccept = extensions.map(extension => `.${extension}`).join(",");
export const resourceFilePath = new RegExp(`^[0-9a-f-]{36}\\/[0-9a-f-]{36}\\.(?:${extensions.join("|")})$`, "i");

export function resourceExtension(name: string): string | null {
  const extension = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase();
  return extension && extension in resourceFormats ? extension : null;
}

export function resourceFormat(name: string): Format | null {
  const extension = resourceExtension(name);
  return extension ? resourceFormats[extension] : null;
}

// Check the actual file header, rather than trusting a filename or MIME type.
export function isPdf(bytes: Uint8Array): boolean {
  return /^%PDF-(?:1\.[0-7]|2\.0)(?:\r|\n| )/.test(
    String.fromCharCode(...bytes.slice(0, 16)),
  );
}

const starts = (bytes: Uint8Array, prefix: number[]) => prefix.every((byte, index) => bytes[index] === byte);

/** `head` is the first few KB of the file (at least 512 bytes, or the whole file if shorter). */
export function matchesResourceFormat(name: string, head: Uint8Array): boolean {
  const format = resourceFormat(name);
  if (!format || !head.length) return false;
  switch (format.signature) {
    case "pdf": return isPdf(head);
    case "zip": return starts(head, [0x50, 0x4b, 0x03, 0x04]);
    case "ole": return starts(head, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    case "rtf": return starts(head, [0x7b, 0x5c, 0x72, 0x74, 0x66]);
    case "text": {
      // Plain text: valid UTF-8 (a multi-byte character may be cut at the end) with no NUL bytes.
      if (head.includes(0)) return false;
      try { new TextDecoder("utf-8", { fatal: true }).decode(head, { stream: true }); return true; }
      catch { return false; }
    }
  }
}

/** The name a download is saved as: the title, made safe, with the file's own extension. */
export function resourceDownloadName(title: string, objectPath: string): string {
  const extension = resourceExtension(objectPath) ?? "bin";
  const base = title.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 120) || "resource";
  return `${base}.${extension}`;
}

const TEXT_LIMIT = 200_000;

/**
 * Text files become something readable on the page: Markdown and plain text as they are,
 * LaTeX, BibTeX and CSV as a code block. Other formats (and very long text) return "".
 */
export function readableText(name: string, bytes: Uint8Array): string {
  const extension = resourceExtension(name);
  if (!extension || resourceFormats[extension].signature !== "text" || resourceFormats[extension].page || bytes.length > TEXT_LIMIT) return "";
  let text: string;
  try { text = new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/^﻿/, "").replace(/\r\n?/g, "\n").trim(); }
  catch { return ""; }
  if (!text) return "";
  if (extension === "md") return text.replace(/^---\n[\s\S]*?\n---\n/, "").trim();
  if (extension === "txt") return text;
  const fence = text.includes("```") ? "~~~~" : "```";
  return `${fence}${extension === "tex" || extension === "bib" ? "latex" : ""}\n${text}\n${fence}`;
}
