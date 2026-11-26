"use client";
import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";
import { MediaLibrary } from "./media-library";

/** Reads ?view= and ?item= in the browser, so the /aesthetics page stays the same for everyone and can be cached. */
export function MediaLibraryFromUrl({ items, albums }: Pick<ComponentProps<typeof MediaLibrary>, "items" | "albums">) {
  const query = useSearchParams(), view = query.get("view"), item = query.get("item");
  return <MediaLibrary key={item ?? "library"} items={items} albums={albums} initialView={view === "all" || (!view && !albums.length) ? "all" : "albums"} initialItem={item} />;
}
