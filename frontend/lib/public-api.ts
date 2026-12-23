export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  active: boolean;
  availablePropertyCount: number;
};

export type PropertyImage = {
  id: string;
  deliveryUrl: string;
  thumbnailUrl: string | null;
  fileName: string;
  mimeType: string;
  fileSize: number;
  width: number | null;
  height: number | null;
  primary: boolean;
  displayOrder: number;
};

export type PropertyVideo = {
  id: string;
  deliveryUrl: string;
  thumbnailUrl: string | null;
  fileName: string;
  mimeType: string;
  fileSize: number;
  width: number | null;
  height: number | null;
  durationSeconds: number | null;
  displayOrder: number;
};

export type Property = {
  id: string;
  title: string;
  slug: string;
  category: Category;
  location: string;
  price: number | null;
  currency: string;
  shortDescription: string | null;
  description: string | null;
  featured: boolean;
  demo: boolean;
  publicationStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  availabilityStatus: string;
  offerType: "SALE" | "RENT" | "LEASE";
  bedrooms: number | null;
  bathrooms: number | null;
  area: number | null;
  areaUnit: "SQFT" | "SQM" | "ACRE" | "HECTARE" | null;
  images: PropertyImage[];
  videos: PropertyVideo[];
  updatedAt?: string;
};

export type PageResponse<T> = {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
};

export type MediaUsageResponse = {
  provider: string;
  registeredImages: number;
  registeredVideos: number;
  registeredStorageBytes: number;
  configuredStorageAlertBytes: number;
  storagePercent: number;
  bandwidthUsage: string;
  videoProcessingUsage: string;
  usageDashboardUrl: string;
};

export type WebsiteSettings = { settings: Record<string, string> };

async function getPublic<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`/api/backend${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function getCategories() {
  return getPublic<Category[]>("/categories");
}

export function getWebsiteSettings() {
  return getPublic<WebsiteSettings>("/website-settings/public");
}

export function getCategory(slug: string) {
  return getPublic<Category>(`/categories/${encodeURIComponent(slug)}`);
}

export function getProperties(categorySlug?: string, page = 0, size = 12, filters: { location?: string; minPrice?: string; maxPrice?: string; offerType?: string } = {}) {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  if (categorySlug) params.set("categorySlug", categorySlug);
  Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
  return getPublic<PageResponse<Property>>(`/properties?${params.toString()}`);
}

export function getFeaturedProperties() {
  return getPublic<PageResponse<Property>>("/properties/featured?page=0&size=6");
}

export function getProperty(slug: string) {
  return getPublic<Property>(`/properties/${encodeURIComponent(slug)}`);
}

export function imageKitVideoManifest(source: string) {
  try {
    const url = new URL(source);
    url.pathname = `${url.pathname}/ik-master.m3u8`;
    url.searchParams.set("tr", "sr-360_480_720_1080");
    return url.toString();
  } catch {
    return source;
  }
}

export function imageKitVideoPoster(source: string) {
  try {
    const url = new URL(source);
    url.pathname = `${url.pathname}/ik-thumbnail.jpg`;
    url.searchParams.set("tr", "so-1,w-960,f-jpg");
    return url.toString();
  } catch {
    return source;
  }
}

export function isDemoProperty(slug: string) {
  return slug.startsWith("demo-");
}

export function demoPropertyImage(slug: string) {
  const images: Record<string, string> = {
    "demo-residential-home": "/images/demo/demo-residential-villa.png",
    "demo-city-apartment": "/images/demo/demo-apartment-living.png",
    "demo-commercial-showroom": "/images/demo/demo-commercial-showroom.png",
  };
  return images[slug] ?? null;
}

export function formatPrice(property: Property) {
  if (property.price === null || property.price === undefined) return "Price on request";
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: property.currency || "INR",
      maximumFractionDigits: 0,
    }).format(property.price);
  } catch {
    return `${property.currency} ${property.price.toLocaleString("en-IN")}`;
  }
}
