"use client";
import { NavigationLink as Link } from "@/components/navigation-link";
import { useT } from "@/components/locale-provider";
import { useOwner } from "@/components/use-owner";

export function AuthLink() {
  const t = useT();
  const signedIn = useOwner();
  return <Link className="signin" href={signedIn ? "/account" : "/sign-in"}>{signedIn ? t("博主管理", "Studio") : t("博主登录", "Sign in")}</Link>;
}
