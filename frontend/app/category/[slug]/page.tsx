import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyCard } from "@/components/public/PropertyCard";
import { getCategories, getCategory, getProperties } from "@/lib/public-api";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  return category ? { title: `${category.name} properties`, description: category.description ?? `Browse ${category.name.toLowerCase()} properties from Akesha Real Estate.` } : { title: "Category not found" };
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const query = await searchParams;
  const page = Math.max(0, Number(query.page) || 0);
  const [category, categories, properties] = await Promise.all([getCategory(slug), getCategories(), getProperties(slug, page)]);
  if (!category) notFound();

  return <main className="catalog-page"><div className="site-width catalog-content">
    <div className="catalog-back"><Link href="/">Akesha Real Estate</Link><span>/</span><Link href="/properties">Properties</Link><span>/</span><span>{category.name}</span></div>
    <div className="catalog-title-row"><div><p className="eyebrow dark-eyebrow">Browse by category</p><h1>{category.name}</h1><p className="catalog-intro">{category.description || `Explore current ${category.name.toLowerCase()} opportunities in Patna and beyond.`}</p></div><a className="button button-dark" href="https://wa.me/919555104018" target="_blank" rel="noreferrer">Ask our team <span>↗</span></a></div>
    <nav className="category-pills" aria-label="Property categories"><Link href="/properties">All properties</Link>{(categories ?? []).map((item) => <Link className={item.slug === slug ? "active" : ""} href={`/category/${encodeURIComponent(item.slug)}`} key={item.id}>{item.name}</Link>)}</nav>
    {!properties ? <div className="catalog-state"><h2>Listings are temporarily unavailable.</h2><p>Contact our team for current availability.</p></div> : properties.content.length ? <><p className="results-count">{properties.totalElements} {properties.totalElements === 1 ? "property" : "properties"} available</p><div className="property-grid">{properties.content.map((property) => <PropertyCard key={property.id} property={property} />)}</div>{properties.totalPages > 1 && <nav className="pagination" aria-label="Category property pages">{page > 0 && <Link href={`/category/${encodeURIComponent(slug)}?page=${page - 1}`}>← Previous</Link>}<span>Page {page + 1} of {properties.totalPages}</span>{page + 1 < properties.totalPages && <Link href={`/category/${encodeURIComponent(slug)}?page=${page + 1}`}>Next →</Link>}</nav>}</> : <div className="catalog-state"><span className="empty-icon">⌂</span><h2>No {category.name.toLowerCase()} properties right now.</h2><p>Our listings are updated regularly. Contact Akesha Real Estate for current availability.</p><a className="button button-dark" href={`https://wa.me/919555104018?text=${encodeURIComponent(`Hello Akesha Real Estate, I am interested in ${category.name} properties.`)}`} target="_blank" rel="noreferrer">Enquire on WhatsApp <span>↗</span></a></div>}
  </div></main>;
}
