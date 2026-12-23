"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PropertyGallery } from "@/components/public/PropertyGallery";
import { PropertyVideoPlayer } from "@/components/public/PropertyVideoPlayer";
import { demoPropertyImage, formatPrice, getProperty, isDemoProperty, type Property } from "@/lib/public-api";

export default function PropertyDetailsPage() {
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("slug");
    Promise.resolve().then(async () => { if (slug) setProperty(await getProperty(slug)); }).finally(() => setLoading(false));
  }, []);
  if (loading) return <main className="catalog-page"><div className="site-width catalog-state" role="status">Loading property…</div></main>;
  if (!property) return <main className="catalog-page"><div className="site-width catalog-state"><h1>Property unavailable</h1><p>This listing may have been removed or is temporarily unavailable.</p><Link className="button button-dark" href="/properties">Browse properties</Link></div></main>;

  const sortedImages = [...property.images].sort((a, b) => Number(b.primary) - Number(a.primary) || a.displayOrder - b.displayOrder);
  const demoImage = isDemoProperty(property.slug) ? demoPropertyImage(property.slug) : null;
  const message = `Hello Akesha Real Estate, I am interested in ${property.title} (${property.location}).`;
  return <main className="catalog-page"><div className="site-width detail-content">
    <div className="catalog-back"><Link href="/">Akesha Real Estate</Link><span>/</span><Link href="/properties">Properties</Link><span>/</span><span>{property.title}</span></div>
    <div className="detail-heading"><div><p className="eyebrow dark-eyebrow">{property.category.name} <span>·</span> {property.location}</p><h1>{property.title}</h1><span className="offer-type-label">{property.offerType === "SALE" ? "For sale" : property.offerType === "RENT" ? "For rent" : "For lease"}</span>{isDemoProperty(property.slug) && <span className="demo-detail-badge">Sample property for local testing</span>}</div><div className="detail-price"><span>PRICE</span><strong>{formatPrice(property)}</strong></div></div>
    <PropertyGallery images={sortedImages} fallbackSource={demoImage} title={property.title} />
    <div className="detail-columns"><section className="detail-description"><p className="eyebrow dark-eyebrow">About this property</p><h2>Property details</h2><p>{property.description || property.shortDescription || "Contact our team to learn more about this property."}</p></section>
      <aside className="detail-contact"><p className="eyebrow">Interested in this property?</p><h2>Let’s talk.</h2><p>Our team can share more details and arrange the next steps.</p><a className="button button-gold" href={`https://wa.me/919555104018?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">Enquire on WhatsApp <span>↗</span></a><a className="detail-phone" href="tel:+919555104018">Call +91 95551 04018</a></aside></div>
    {property.videos.length > 0 && <section className="detail-videos"><p className="eyebrow dark-eyebrow">Take a closer look</p><h2>Property videos</h2><div className="video-grid">{property.videos.map((video) => <PropertyVideoPlayer key={video.id} video={video} title={property.title} />)}</div></section>}
  </div></main>;
}
