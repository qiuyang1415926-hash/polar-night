"use client";
import { useSearchParams } from "next/navigation";
import type { ComponentProps } from "react";
import { MediaLibrary } from "./media-library";

/** Opens on every photo; ?view=albums opens the albums, ?view=food the food planet (?spot= at one place). Reads them in the browser, so the /aesthetics page stays the same for everyone and can be cached. */
export function MediaLibraryFromUrl({ items, albumItems, albums }: Pick<ComponentProps<typeof MediaLibrary>, "items" | "albumItems" | "albums">) {
  const query = useSearchParams(), view = query.get("view"), item = query.get("item"), spot = query.get("spot");
  return <MediaLibrary key={item ?? spot ?? "library"} items={items} albumItems={albumItems} albums={albums} initialView={view === "food" ? "food" : view === "albums" && albums.length ? "albums" : "all"} initialItem={item} initialSpot={spot} />;
}
