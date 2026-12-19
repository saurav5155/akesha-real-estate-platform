"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PropertyCard } from "@/components/public/PropertyCard";
import { getCategories, getProperties, type Category, type PageResponse, type Property } from "@/lib/public-api";

export default function PropertiesPage() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [result, setResult] = useState<PageResponse<Property> | null>(null);
  const [categorySlug, setCategorySlug] = useState("");
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialCategory = params.get("categorySlug") ?? "";
    const initialPage = Math.max(0, Number(params.get("page")) || 0);
    setCategorySlug(initialCategory);
    setPage(initialPage);
    Promise.all([getCategories(), getProperties(initialCategory || undefined, initialPage)])
      .then(([loadedCategories, listings]) => { setCategories(loadedCategories); setResult(listings); })
      .finally(() => setLoading(false));
  }, []);

  const activeCategory = categories?.find((category) => category.slug === categorySlug);
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const listingHref = (params: URLSearchParams) => `${basePath}/properties?${params.toString()}`;
  const pageHref = (nextPage: number) => listingHref(new URLSearchParams({ ...(categorySlug ? { categorySlug } : {}), page: String(nextPage) }));

  return (
    <main className="catalog-page">
      <div className="site-width catalog-content">
        <div className="catalog-back"><Link href="/#home">Akesha Real Estate</Link><span>/</span><span>Properties</span></div>
        <div className="catalog-title-row">
          <div><p className="eyebrow dark-eyebrow">Find your next opportunity</p><h1>{activeCategory?.name ?? "Available properties"}</h1><p className="catalog-intro">Explore homes, commercial spaces, rentals and property opportunities in Patna and beyond.</p></div>
          <a className="button button-dark" href="https://wa.me/919555104018" target="_blank" rel="noreferrer">Ask our team <span>↗</span></a>
        </div>
        <nav className="category-pills" aria-label="Filter properties by category">
          <a className={!categorySlug ? "active" : ""} href={listingHref(new URLSearchParams())}>All properties</a>
          {(categories ?? []).filter((category) => category.active).map((category) => <a className={categorySlug === category.slug ? "active" : ""} href={listingHref(new URLSearchParams({ categorySlug: category.slug }))} key={category.id}>{category.name}</a>)}
        </nav>
        {loading ? <div className="catalog-state" role="status"><h2>Loading available properties…</h2></div> : !categories || !result ? (
          <div className="catalog-state"><span className="empty-icon">⌂</span><h2>Property listings are temporarily unavailable.</h2><p>Contact our team and we’ll be happy to share current availability.</p><a className="button button-dark" href="https://wa.me/919555104018" target="_blank" rel="noreferrer">Contact Akesha <span>↗</span></a></div>
        ) : result.content.length ? (
          <><p className="results-count">{result.totalElements} {result.totalElements === 1 ? "property" : "properties"} available</p><div className="property-grid">{result.content.map((property) => <PropertyCard property={property} key={property.id} />)}</div>
            {result.totalPages > 1 && <nav className="pagination" aria-label="Property pages">{page > 0 && <a href={pageHref(page - 1)}>← Previous</a>}<span>Page {page + 1} of {result.totalPages}</span>{page + 1 < result.totalPages && <a href={pageHref(page + 1)}>Next →</a>}</nav>}
          </>
        ) : <div className="catalog-state"><span className="empty-icon">⌂</span><h2>{activeCategory ? `No ${activeCategory.name.toLowerCase()} listings right now.` : "No published properties right now."}</h2><p>Our listings are updated regularly. Reach out for current availability or tell us what you’re looking for.</p><a className="button button-dark" href={`https://wa.me/919555104018?text=${encodeURIComponent("Hello Akesha Real Estate, I would like to know about available properties.")}`} target="_blank" rel="noreferrer">Enquire on WhatsApp <span>↗</span></a></div>}
      </div>
    </main>
  );
}
