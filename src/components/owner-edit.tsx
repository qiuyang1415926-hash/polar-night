"use client";
import Link from "next/link";
import { useOwner } from "@/components/use-owner";

/** For the owner only: jump from the page being read straight into its editor. */
export function OwnerEdit({ slug }: { slug: string }) {
  const owner = useOwner();
  if (!owner) return null;
  return <Link className="owner-edit" href={`/admin?edit=${encodeURIComponent(slug)}`}><span aria-hidden="true">✎</span> 编辑这篇</Link>;
}
