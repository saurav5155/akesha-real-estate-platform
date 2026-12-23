"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { offerLabel, PropertyFacts } from "@/components/public/PropertyCard";
import { PropertyGallery } from "@/components/public/PropertyGallery";
import { PropertyVideoPlayer } from "@/components/public/PropertyVideoPlayer";
import { useSite } from "@/components/public/SiteFrame";
import { PropertyDetailSkeleton } from "@/components/public/Skeletons";
import { demoPropertyImage, formatPrice, getProperty, isDemoProperty, type Property } from "@/lib/public-api";

function PropertyFromAddress() {
  const slug = useSearchParams().get("slug") ?? "";
  return <PropertyDetails key={slug} slug={slug} />;
}

function PropertyDetails({ slug }: { slug: string }) {
  const { contact } = useSite();
  // undefined while loading, null when there is nothing to show.
  const [property, setProperty] = useState<Property | null | undefined>(slug ? undefined : null);
  useEffect(() => {
    if (!slug) return;
    let current = true;
    void getProperty(slug).then((loaded) => {
      if (!current) return;
      setProperty(loaded);
      if (loaded) document.title = `${loaded.title} | Akesha Real Estate`;
    });
    return () => { current = false; };
  }, [slug]);

  if (property === undefined) return <PropertyDetailSkeleton />;
  if (!property) return <div className="catalog-state"><h1>Property unavailable</h1><p>This listing may have been removed, or it couldn’t be loaded just now.</p><Link className="button button-dark" href="/properties">Browse properties</Link></div>;

  const sortedImages = [...property.images].sort((a, b) => Number(b.primary) - Number(a.primary) || a.displayOrder - b.displayOrder);
  const demo = isDemoProperty(property.slug);
  return <>
    <nav className="catalog-back" aria-label="Breadcrumb"><Link href="/properties">Properties</Link><span aria-hidden="true">/</span><Link href={`/properties?categorySlug=${encodeURIComponent(property.category.slug)}`}>{property.category.name}</Link></nav>
    <div className="detail-heading"><div><h1>{property.title}</h1><p className="detail-location">{property.location}</p><span className="offer-type-label">{offerLabel(property)}</span>{demo && <span className="demo-detail-badge">Sample property for local testing</span>}</div><div className="detail-price"><span>Price</span><strong>{formatPrice(property)}</strong></div></div>
    <PropertyGallery images={sortedImages} fallbackSource={demo ? demoPropertyImage(property.slug) : null} title={property.title} />
    <div className="detail-columns"><section className="detail-description"><h2>Property details</h2><PropertyFacts property={property} /><p>{property.description || property.shortDescription || "Contact our team to learn more about this property."}</p></section>
      <aside className="detail-contact"><h2>Interested?</h2><p>Our team can share more details and arrange a visit.</p><a className="button button-gold" href={contact.whatsapp(`Hello Akesha Real Estate, I am interested in ${property.title} (${property.location}).`)} target="_blank" rel="noreferrer">Enquire on WhatsApp</a><a className="button button-outline" href={contact.phoneHref}>Call {contact.phone}</a></aside></div>
    {property.videos.length > 0 && <section className="detail-videos"><h2>Property videos</h2><div className="video-grid">{property.videos.map((video) => <PropertyVideoPlayer key={video.id} video={video} title={property.title} />)}</div></section>}
  </>;
}

export default function PropertyDetailsPage() {
  return <main className="catalog-page"><div className="site-width detail-content"><Suspense fallback={<PropertyDetailSkeleton />}><PropertyFromAddress /></Suspense></div></main>;
}
