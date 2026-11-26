"use client";

import Link, { useLinkStatus } from "next/link";
import { useState, type ComponentProps } from "react";

function NavigationHint() {
  const { pending } = useLinkStatus();
  return <span aria-hidden="true" className={`navigation-hint${pending ? " is-pending" : ""}`} />;
}

/**
 * A link that shows a small pending dot while its page is on the way. Every page here renders per
 * request, and Next.js does not prefetch such pages unless asked for the full page, so:
 * `prefetch` (true) loads the whole page as soon as the link is on screen — the header uses it, so a
 * module opens from memory; without it the whole page is still fetched the moment the pointer or focus
 * arrives, which is usually a few hundred milliseconds before the click.
 */
export function NavigationLink({ children, onMouseEnter, onFocus, onTouchStart, prefetch, ...props }: ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false);
  const warm = () => setIntent(true);
  return <Link {...props} prefetch={prefetch === true || intent ? true : false}
    onMouseEnter={event => { warm(); onMouseEnter?.(event); }}
    onFocus={event => { warm(); onFocus?.(event); }}
    onTouchStart={event => { warm(); onTouchStart?.(event); }}>
    {children}<NavigationHint />
  </Link>;
}
