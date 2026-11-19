import { ViewTransition, type ReactNode } from "react";
/**
 * The same name on two pages makes the browser carry one element into the other during
 * navigation (a list title growing into the article heading). default="none" keeps it still
 * during unrelated transitions.
 */
export function Morph({ name, children }: { name: string; children: ReactNode }) {
  return <ViewTransition name={name} share="morph" default="none">{children}</ViewTransition>;
}
/** View-transition names allow letters, digits, - and _ only. */
export const morphName = (kind: string, slug: string) => `${kind}-${slug}`.replace(/[^a-zA-Z0-9_-]/g, "_");
