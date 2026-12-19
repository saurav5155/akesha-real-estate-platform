import type { MetadataRoute } from "next";
import { getCategories, getProperties } from "@/lib/public-api";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
export const revalidate = 3600;
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, listings] = await Promise.all([getCategories(), getProperties(undefined, 0, 50)]);
  const base: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/properties`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/contact`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${siteUrl}/list-property`, changeFrequency: "monthly", priority: 0.65 },
    { url: `${siteUrl}/privacy-policy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${siteUrl}/terms-and-conditions`, changeFrequency: "yearly", priority: 0.2 },
  ];
  const categoryUrls: MetadataRoute.Sitemap = (categories ?? []).map((category) => ({
    url: `${siteUrl}/properties?categorySlug=${encodeURIComponent(category.slug)}`,
    changeFrequency: "daily",
    priority: 0.75,
  }));
  let allProperties = listings?.content ?? [];
  if (listings) {
    const remaining = await Promise.all(Array.from({ length: Math.max(0, listings.totalPages - 1) }, (_, index) => getProperties(undefined, index + 1, 50)));
    allProperties = [...allProperties, ...remaining.flatMap((result) => result?.content ?? [])];
  }
  return [...base, ...categoryUrls, ...allProperties.map((property) => ({
    url: `${siteUrl}/property?slug=${encodeURIComponent(property.slug)}`,
    lastModified: property.updatedAt,
    changeFrequency: "weekly" as const,
    priority: property.featured ? 0.85 : 0.7,
  }))];
}
