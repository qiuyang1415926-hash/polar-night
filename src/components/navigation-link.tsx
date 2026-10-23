"use client";

import Link, { useLinkStatus } from "next/link";
import { useState, type ComponentProps } from "react";

function NavigationHint() {
  const { pending } = useLinkStatus();
  return <span aria-hidden="true" className={`navigation-hint${pending ? " is-pending" : ""}`} />;
}

/** Warm only the destination the visitor points to, rather than every page. */
export function NavigationLink({ children, onMouseEnter, onFocus, ...props }: ComponentProps<typeof Link>) {
  const [intent, setIntent] = useState(false);
  return <Link {...props} prefetch={intent ? true : null}
    onMouseEnter={event => { setIntent(true); onMouseEnter?.(event); }}
    onFocus={event => { setIntent(true); onFocus?.(event); }}>
    {children}<NavigationHint />
  </Link>;
}
