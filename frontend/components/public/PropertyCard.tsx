import Link from "next/link";
import { formatPrice, type Property } from "@/lib/public-api";
import { PropertyPhoto } from "@/components/public/PropertyPhoto";

export function offerLabel({ offerType }: Property) {
  return offerType === "SALE" ? "For sale" : offerType === "RENT" ? "For rent" : "For lease";
}

export function PropertyFacts({ property }: { property: Property }) {
  if (property.bedrooms === null && property.bathrooms === null && property.area === null) return null;
  return <ul className="listing-card-facts" aria-label="Property details">
    {property.bedrooms !== null && <li>{property.bedrooms} {property.bedrooms === 1 ? "bed" : "beds"}</li>}
    {property.bathrooms !== null && <li>{property.bathrooms} {property.bathrooms === 1 ? "bath" : "baths"}</li>}
    {property.area !== null && <li>{new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(property.area)} {property.areaUnit?.toLowerCase()}</li>}
  </ul>;
}

export function PropertyCard({ property }: { property: Property }) {
  const cover = property.images.find((image) => image.primary) ?? property.images[0];
  const photo = cover?.thumbnailUrl ?? cover?.deliveryUrl ?? null;

  return (
    <article className="listing-card">
      <Link className="listing-card-image" href={`/property?slug=${encodeURIComponent(property.slug)}`}>
        <PropertyPhoto source={photo} alt={property.title} width={720} />
        {property.featured && <span className="featured-badge">Featured</span>}
        <span className="offer-type-badge">{offerLabel(property)}</span>
      </Link>
      <div className="listing-card-copy">
        <p className="listing-card-meta">{property.category.name} <span>·</span> {property.location}</p>
        <h3><Link href={`/property?slug=${encodeURIComponent(property.slug)}`}>{property.title}</Link></h3>
        {property.shortDescription && <p className="listing-card-description">{property.shortDescription}</p>}
        <PropertyFacts property={property} />
        <div className="listing-card-bottom"><strong>{formatPrice(property)}</strong><Link href={`/property?slug=${encodeURIComponent(property.slug)}`} aria-label={`View ${property.title}`}>View details <span>↗</span></Link></div>
      </div>
    </article>
  );
}
