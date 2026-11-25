"use client";
import Image, { type ImageProps } from "next/image";
import { sizedPhotoSrc, isResizablePhoto } from "@/lib/media-library";

/**
 * next/image with two small kindnesses. A resizable site photo (/api/media/<id>?w=…) gets a real srcset: the
 * browser picks the 480 px copy for small tiles and screens and the 960 px one for the rest, so
 * phones download a quarter of the bytes. And every photo fades in once it has decoded, over the
 * frame's breathing placeholder, instead of painting in strips. Other addresses load as they are.
 */
export function FadeImage({ src, alt, className, onLoad, onError, ...props }: Omit<ImageProps, "src" | "loader" | "unoptimized"> & { src: string }) {
  const site = isResizablePhoto(src), local = src.startsWith("/images/");
  return <Image {...props} src={src} alt={alt} className={`fade-image${className ? ` ${className}` : ""}`}
    {...(site ? { loader: ({ src: url, width }: { src: string; width: number }) => sizedPhotoSrc(url, width) } : { unoptimized: !local })}
    onLoad={event => { event.currentTarget.dataset.loaded = ""; onLoad?.(event); }}
    onError={event => { event.currentTarget.dataset.loaded = ""; onError?.(event); }} />;
}
