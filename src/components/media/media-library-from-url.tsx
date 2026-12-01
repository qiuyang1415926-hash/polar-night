"use client";
import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";
import { MediaLibrary } from "./media-library";

/** Opens on every photo; ?view=albums opens the albums. Reads ?view= and ?item= in the browser, so the /aesthetics page stays the same for everyone and can be cached. */
export function MediaLibraryFromUrl({ items, albumItems, albums }: Pick<ComponentProps<typeof MediaLibrary>, "items" | "albumItems" | "albums">) {
  const query = useSearchParams(), view = query.get("view"), item = query.get("item");
  return <MediaLibrary key={item ?? "library"} items={items} albumItems={albumItems} albums={albums} initialView={view === "albums" && albums.length ? "albums" : "all"} initialItem={item} />;
}
