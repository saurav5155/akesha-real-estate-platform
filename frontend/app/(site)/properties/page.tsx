"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PropertyCard } from "@/components/public/PropertyCard";
import { searchHref } from "@/components/public/PropertySearch";
import { useSite } from "@/components/public/SiteFrame";
import { PropertySkeletons } from "@/components/public/Skeletons";
import { getProperties, type PageResponse, type Property } from "@/lib/public-api";

const filterNames = ["location", "minPrice", "maxPrice", "offerType"] as const;

function PropertyResults() {
  const search = useSearchParams().toString();
  // A new search starts again from the loading state.
  return <PropertyList key={search} search={search} />;
}

function PropertyList({ search }: { search: string }) {
  const router = useRouter();
  const { categories, contact } = useSite();
  // undefined while loading, null when the service could not be reached.
  const [result, setResult] = useState<PageResponse<Property> | null>();
  const params = new URLSearchParams(search);
  const value = (name: string) => params.get(name) ?? "";
  const categorySlug = value("categorySlug");
  const page = Math.max(0, Math.floor(Number(value("page"))) || 0);
  const activeCategory = categories?.find((category) => category.slug === categorySlug);
  const filtered = Boolean(categorySlug) || filterNames.some((name) => value(name));

  useEffect(() => {
    let current = true;
    const query = new URLSearchParams(search);
    const filters = Object.fromEntries(filterNames.map((name) => [name, query.get(name) ?? ""]));
    void getProperties(query.get("categorySlug") || undefined, page, 12, filters).then((loaded) => { if (current) setResult(loaded); });
    return () => { current = false; };
  }, [search, page]);

  function href(changes: Record<string, string>) {
    const next = new URLSearchParams(search);
    next.delete("page");
    for (const [name, changed] of Object.entries(changes)) { if (changed) next.set(name, changed); else next.delete(name); }
    return next.size ? `/properties?${next}` : "/properties";
  }
  function applyFilters(event: FormEvent<HTMLFormElement>) { event.preventDefault(); router.push(searchHref(event.currentTarget), { scroll: false }); }

  return <>
    <nav className="category-pills" aria-label="Filter properties by category">
      <Link scroll={false} href={href({ categorySlug: "" })} aria-current={categorySlug ? undefined : "true"}>All properties</Link>
      {categories?.map((category) => <Link scroll={false} href={href({ categorySlug: category.slug })} aria-current={categorySlug === category.slug ? "true" : undefined} key={category.id}>{category.name}</Link>)}
    </nav>
    <form className="property-filters" onSubmit={applyFilters} aria-label="Filter properties">
      <input type="hidden" name="categorySlug" value={categorySlug} />
      <label>Location<input name="location" maxLength={100} defaultValue={value("location")} placeholder="Area in Patna" /></label>
      <label>Listing type<select name="offerType" defaultValue={value("offerType")}><option value="">Any</option><option value="SALE">For sale</option><option value="RENT">For rent</option><option value="LEASE">For lease</option></select></label>
      <label>Minimum price (₹)<input name="minPrice" type="number" min="0" defaultValue={value("minPrice")} /></label>
      <label>Maximum price (₹)<input name="maxPrice" type="number" min="0" defaultValue={value("maxPrice")} /></label>
      <button className="button button-gold">Search</button>
    </form>
    {result === undefined ? <PropertySkeletons count={6} /> : result === null ? (
      <div className="catalog-state"><h2>We couldn’t load the listings.</h2><p>Check your connection and reload the page, or contact our team for current availability.</p><a className="button button-dark" href={contact.whatsapp("Hello Akesha Real Estate, please share current property availability.")} target="_blank" rel="noreferrer">Ask on WhatsApp</a></div>
    ) : result.content.length ? <>
      <p className="results-count" role="status">{result.totalElements} {result.totalElements === 1 ? "property" : "properties"} available{filtered && <> · <Link href="/properties" scroll={false}>Clear filters</Link></>}</p>
      <div className="property-grid">{result.content.map((property) => <PropertyCard property={property} key={property.id} />)}</div>
      {result.totalPages > 1 && <nav className="pagination" aria-label="Property pages">{page > 0 && <Link href={href({ page: page > 1 ? String(page - 1) : "" })}>← Previous</Link>}<span>Page {page + 1} of {result.totalPages}</span>{page + 1 < result.totalPages && <Link href={href({ page: String(page + 1) })}>Next →</Link>}</nav>}
    </> : <div className="catalog-state" role="status">
      <h2>{filtered ? activeCategory && !filterNames.some((name) => value(name)) ? `No ${activeCategory.name} listings right now.` : "No properties match your search." : "No published properties right now."}</h2>
      <p>Tell us what you’re looking for and our team will help you find it.</p>
      <div className="state-actions"><a className="button button-dark" href={contact.whatsapp("Hello Akesha Real Estate, I would like to know about available properties.")} target="_blank" rel="noreferrer">Ask on WhatsApp</a>{filtered && <Link className="text-link" href="/properties" scroll={false}>Clear filters</Link>}</div>
    </div>}
  </>;
}

export default function PropertiesPage() {
  return <main className="catalog-page"><div className="site-width catalog-content">
    <h1>Available properties</h1>
    <p className="catalog-intro">Homes, commercial spaces and rentals in Patna and beyond.</p>
    <Suspense fallback={<PropertySkeletons count={6} />}><PropertyResults /></Suspense>
  </div></main>;
}
