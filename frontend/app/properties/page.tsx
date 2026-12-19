import Link from "next/link";
import { PropertyCard } from "@/components/public/PropertyCard";
import { getCategories, getProperties } from "@/lib/public-api";

type Props = { searchParams: Promise<{ categorySlug?: string; page?: string }> };

export const metadata = { title: "Available Properties", description: "Browse available properties from Akesha Real Estate in Patna, Bihar." };
export const dynamic = "force-dynamic";

export default async function PropertiesPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(0, Number(params.page) || 0);
  const categorySlug = params.categorySlug;
  const [categories, result] = await Promise.all([getCategories(), getProperties(categorySlug, page)]);
  const activeCategory = categories?.find((category) => category.slug === categorySlug);

  return (
    <main className="catalog-page">
      <div className="site-width catalog-content">
        <div className="catalog-back"><Link href="/#home">Akesha Real Estate</Link><span>/</span><span>Properties</span></div>
        <div className="catalog-title-row">
          <div><p className="eyebrow dark-eyebrow">Find your next opportunity</p><h1>{activeCategory?.name ?? "Available properties"}</h1><p className="catalog-intro">Explore homes, commercial spaces, rentals and property opportunities in Patna and beyond.</p></div>
          <a className="button button-dark" href="https://wa.me/919555104018" target="_blank" rel="noreferrer">Ask our team <span>↗</span></a>
        </div>

        <nav className="category-pills" aria-label="Filter properties by category">
          <Link className={!categorySlug ? "active" : ""} href="/properties">All properties</Link>
          {(categories ?? []).map((category) => <Link className={categorySlug === category.slug ? "active" : ""} href={`/properties?categorySlug=${encodeURIComponent(category.slug)}`} key={category.id}>{category.name}</Link>)}
        </nav>

        {!categories || !result ? (
          <div className="catalog-state"><span className="empty-icon">⌂</span><h2>Property listings are temporarily unavailable.</h2><p>Contact our team and we’ll be happy to share current availability.</p><a className="button button-dark" href="https://wa.me/919555104018" target="_blank" rel="noreferrer">Contact Akesha <span>↗</span></a></div>
        ) : result.content.length ? (
          <>
            <p className="results-count">{result.totalElements} {result.totalElements === 1 ? "property" : "properties"} available</p>
            <div className="property-grid">{result.content.map((property) => <PropertyCard property={property} key={property.id} />)}</div>
            {result.totalPages > 1 && <nav className="pagination" aria-label="Property pages">
              {page > 0 && <Link href={`/properties?${new URLSearchParams({ ...(categorySlug ? { categorySlug } : {}), page: String(page - 1) }).toString()}`}>← Previous</Link>}
              <span>Page {page + 1} of {result.totalPages}</span>
              {page + 1 < result.totalPages && <Link href={`/properties?${new URLSearchParams({ ...(categorySlug ? { categorySlug } : {}), page: String(page + 1) }).toString()}`}>Next →</Link>}
            </nav>}
          </>
        ) : (
          <div className="catalog-state"><span className="empty-icon">⌂</span><h2>{activeCategory ? `No ${activeCategory.name.toLowerCase()} listings right now.` : "No published properties right now."}</h2><p>Our listings are updated regularly. Reach out for current availability or tell us what you’re looking for.</p><a className="button button-dark" href={`https://wa.me/919555104018?text=${encodeURIComponent("Hello Akesha Real Estate, I would like to know about available properties.")}`} target="_blank" rel="noreferrer">Enquire on WhatsApp <span>↗</span></a></div>
        )}
      </div>
    </main>
  );
}
