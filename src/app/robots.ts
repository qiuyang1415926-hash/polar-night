import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/career";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/sign-in", "/api/", "/auth/"] }, sitemap: `${siteUrl}/sitemap.xml` };
}
