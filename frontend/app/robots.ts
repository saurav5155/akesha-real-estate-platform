import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return { rules: { userAgent: "*", allow: `${basePath}/`, disallow: `${basePath}/admin/` }, sitemap: `${siteUrl}/sitemap.xml` };
}
