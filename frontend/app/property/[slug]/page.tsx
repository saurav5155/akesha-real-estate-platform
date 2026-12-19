import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyGallery } from "@/components/public/PropertyGallery";
import { PropertyVideoPlayer } from "@/components/public/PropertyVideoPlayer";
import { demoPropertyImage, formatPrice, getProperty, isDemoProperty } from "@/lib/public-api";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const property = await getProperty(slug);
  if (!property) return { title: "Property not found" };
  return {
    title: property.title,
    description: property.shortDescription || `${property.category.name} in ${property.location} from Akesha Real Estate.`,
  };
}

export default async function PropertyDetailsPage({ params }: Props) {
  const { slug } = await params;
  const property = await getProperty(slug);
  if (!property) notFound();

  const sortedImages = [...property.images].sort((a, b) => Number(b.primary) - Number(a.primary) || a.displayOrder - b.displayOrder);
  const demoImage = isDemoProperty(property.slug) ? demoPropertyImage(property.slug) : null;
  const message = `Hello Akesha Real Estate, I am interested in ${property.title} (${property.location}).`;

  return (
    <main className="catalog-page">
      <div className="site-width detail-content">
        <div className="catalog-back"><Link href="/">Akesha Real Estate</Link><span>/</span><Link href="/properties">Properties</Link><span>/</span><span>{property.title}</span></div>
        <div className="detail-heading"><div><p className="eyebrow dark-eyebrow">{property.category.name} <span>·</span> {property.location}</p><h1>{property.title}</h1><span className="offer-type-label">{property.offerType === "SALE" ? "For sale" : property.offerType === "RENT" ? "For rent" : "For lease"}</span>{isDemoProperty(property.slug) && <span className="demo-detail-badge">Sample property for local testing</span>}</div><div className="detail-price"><span>PRICE</span><strong>{formatPrice(property)}</strong></div></div>
        <PropertyGallery images={sortedImages} fallbackSource={demoImage} title={property.title} />

        <div className="detail-columns">
          <section className="detail-description"><p className="eyebrow dark-eyebrow">About this property</p><h2>Property details</h2><p>{property.description || property.shortDescription || "Contact our team to learn more about this property."}</p></section>
          <aside className="detail-contact"><p className="eyebrow">Interested in this property?</p><h2>Let’s talk.</h2><p>Our team can share more details and arrange the next steps.</p><a className="button button-gold" href={`https://wa.me/919555104018?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer">Enquire on WhatsApp <span>↗</span></a><a className="detail-phone" href="tel:+919555104018">Call +91 95551 04018</a></aside>
        </div>

        {property.videos.length > 0 && <section className="detail-videos"><p className="eyebrow dark-eyebrow">Take a closer look</p><h2>Property videos</h2><div className="video-grid">{property.videos.map((video) => <PropertyVideoPlayer key={video.id} video={video} title={property.title} />)}</div></section>}
      </div>
    </main>
  );
}
