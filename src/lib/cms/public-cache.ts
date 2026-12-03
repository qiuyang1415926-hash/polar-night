import "server-only";
import { revalidateTag, unstable_cache } from "next/cache";

/**
 * Everything visitors read is published content, identical for every visitor,
 * so it is cached across requests instead of queried on every page view.
 * Studio writes call refreshPublicSite(), so a publish shows up on the next visit.
 * The hourly revalidate is only a safety net for changes made outside the studio.
 */
export const SITE_CONTENT_TAG = "site-content";

export function cachedPublic<Args extends unknown[], Result>(name: string, load: (...args: Args) => Promise<Result>) {
  // Loaders throw on failure: errors are never cached, so a brief outage cannot freeze an empty page for an hour.
  return unstable_cache(load, [`public:${name}`], { tags: [SITE_CONTENT_TAG], revalidate: 3600 });
}

/**
 * Call after any successful studio write. Stale-while-revalidate: the next visit to each page still gets the
 * previous copy at once while a fresh one is built in the background, and the visit after that sees the change.
 * (Expiring at once made every page's next visitor wait seconds for a full rebuild after each edit.)
 */
export function refreshPublicSite() {
  revalidateTag(SITE_CONTENT_TAG, "max");
}

/** Wrap a studio route handler: a successful write refreshes what visitors see. */
export function revalidating<Args extends unknown[]>(handler: (...args: Args) => Promise<Response>) {
  return async (...args: Args) => {
    const response = await handler(...args);
    if (response.ok) refreshPublicSite();
    return response;
  };
}
