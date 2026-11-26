"use client";
import { NavigationLink as Link } from "@/components/navigation-link";
import { useOwner } from "@/components/use-owner";

export function AuthLink() {
  const signedIn = useOwner();
  return <Link className="signin" href={signedIn ? "/account" : "/sign-in"}>yang</Link>;
}
