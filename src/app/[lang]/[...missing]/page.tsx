import { notFound } from "next/navigation";
/** Any address no page claims: show the site's own 404 inside the site's frame and language. */
export default function Missing() { notFound(); }
