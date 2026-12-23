"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CategoryCard } from "@/components/public/CategoryCard";
import { EnquiryForm } from "@/components/public/EnquiryForm";
import { PropertyCard } from "@/components/public/PropertyCard";
import { PropertyPhoto } from "@/components/public/PropertyPhoto";
import { PropertySearch } from "@/components/public/PropertySearch";
import { useSite } from "@/components/public/SiteFrame";
import { CategorySkeletons, PropertySkeletons } from "@/components/public/Skeletons";
import { getFeaturedProperties, getProperties, type PageResponse, type Property } from "@/lib/public-api";

const categoryFallbacks: Record<string, string> = {
  residential: "/images/demo/demo-residential-villa.webp",
  commercial: "/images/demo/demo-commercial-showroom.webp",
  "flats-apartments": "/images/demo/demo-apartment-living.webp",
  "rental-properties": "/images/demo/demo-apartment-living.webp",
  warehouse: "/images/demo/demo-commercial-showroom.webp",
};

function coverOf(property: Property | undefined) {
  if (!property) return null;
  const cover = property.images.find((image) => image.primary) ?? property.images[0];
  return cover?.thumbnailUrl ?? cover?.deliveryUrl ?? null;
}

export default function HomePage() {
  const { categories, contact } = useSite();
  // undefined while loading, null when the service could not be reached.
  const [featured, setFeatured] = useState<PageResponse<Property> | null>();
  const [listings, setListings] = useState<PageResponse<Property> | null>();
  useEffect(() => {
    void Promise.all([getFeaturedProperties(), getProperties(undefined, 0, 6)]).then(([loadedFeatured, loadedListings]) => {
      setFeatured(loadedFeatured);
      setListings(loadedListings);
    });
  }, []);
  const featuredProperties = featured?.content ?? [];
  const properties = [...featuredProperties, ...(listings?.content ?? []).filter((property) => !featuredProperties.some((item) => item.id === property.id))].slice(0, 6);

  return (
    <main>
      <section className="hero" id="home" aria-labelledby="home-title">
        <div className="hero-media" aria-hidden="true"><PropertyPhoto source="/images/demo/demo-residential-villa.webp" alt="" width={1600} className="hero-photo" sizes="(max-width: 780px) 100vw, 60vw" priority /></div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="site-width hero-content">
          <h1 id="home-title">Find a property that<br className="hero-title-break" /> defines <em>your lifestyle.</em></h1>
          <p className="hero-copy">Thoughtful guidance to help you explore homes, rentals and commercial property in Patna and beyond.</p>
          <PropertySearch />
          <p className="hero-note">Have a property to sell or rent? <Link href="/list-property">List it with us</Link></p>
        </div>
      </section>

      <section className="intro-section" id="about" aria-labelledby="about-title">
        <div className="site-width intro-grid">
          <div>
            <p className="eyebrow dark-eyebrow">Akesha Real Estate</p>
            <h2 id="about-title">Real estate decisions deserve a more personal approach.</h2>
          </div>
          <div className="intro-copy">
            <p>Akesha Real Estate, a unit of Akesha Engrossment Pvt. Ltd., helps people explore property opportunities with clear information and personal assistance.</p>
            <p>Tell us what matters to you. Our team can help you understand the available listings and next steps.</p>
            <Link className="text-link" href="/contact">Talk with our team</Link>
          </div>
        </div>
        <div className="site-width value-row">
          <article><span>01</span><div><h3>Clear information</h3><p>Explore listings with the details available to us.</p></div></article>
          <article><span>02</span><div><h3>Personal assistance</h3><p>Contact our team with your questions and preferences.</p></div></article>
          <article><span>03</span><div><h3>Owner review</h3><p>Submitted listings are reviewed before publication.</p></div></article>
        </div>
      </section>

      <section className="projects-section categories-section" id="categories" aria-labelledby="categories-title">
        <div className="site-width">
          <div className="section-heading">
            <div><p className="eyebrow">Explore with Akesha</p><h2 id="categories-title">Find the right place for <em>what’s next.</em></h2></div>
            <p>Choose a category to see what’s available now.</p>
          </div>
          {categories ? <div className="category-grid">
            {categories.map((category, index) => {
              const representative = properties.find((property) => property.category.slug === category.slug && !property.demo);
              return <CategoryCard key={category.id} category={category} index={index}
                imageSource={coverOf(representative) ?? categoryFallbacks[category.slug] ?? "/images/demo/demo-residential-villa.webp"} />;
            })}
            {categories.length === 0 && <p className="catalog-inline-state">Our property categories are being updated. Contact our team and we’ll help you find the right listing.</p>}
          </div> : categories === undefined ? <CategorySkeletons /> : <p className="catalog-inline-state">We couldn’t load the property categories. Please reload the page or contact our team.</p>}
        </div>
      </section>

      <section className="listing-section" id="properties" aria-labelledby="properties-title">
        <div className="site-width">
          <div className="section-heading listing-heading">
            <div><p className="eyebrow dark-eyebrow">The right opportunity starts here</p><h2 id="properties-title">{featuredProperties.length > 0 ? <>Featured <em>properties</em></> : <>Available <em>properties</em></>}</h2></div>
            <Link className="text-link" href="/properties">View all properties <span aria-hidden="true">↗</span></Link>
          </div>
          {properties.length > 0 ? <div className="property-grid featured-grid">
            {properties.map((property) => <PropertyCard property={property} key={property.id} />)}
          </div> : featured === undefined ? <PropertySkeletons /> : <div className="empty-listings">
            <span className="empty-icon" aria-hidden="true">⌂</span>
            <h3>{featured || listings ? "New property opportunities are on the way." : "Property listings are temporarily unavailable."}</h3>
            <p>{featured || listings ? "There are no published properties right now. Contact our team for current availability." : "Please contact our team while we reconnect to the listings service."}</p>
            <a className="button button-dark" href={contact.whatsapp("Hello Akesha Real Estate, please share current property availability.")} target="_blank" rel="noreferrer">Ask about availability <span aria-hidden="true">↗</span></a>
          </div>}
        </div>
      </section>

      <section className="owner-cta" aria-labelledby="owner-title">
        <div className="site-width owner-cta-inner">
          <div><p className="eyebrow">For property owners</p><h2 id="owner-title">Have a property to <em>sell, rent or lease?</em></h2>
            <p>Share the details with our team. Each request is reviewed before a listing can be published.</p></div>
          <Link className="button button-gold" href="/list-property">List your property <span aria-hidden="true">↗</span></Link>
        </div>
      </section>

      <section className="contact-section" id="contact" aria-labelledby="contact-title">
        <div className="site-width contact-grid">
          <div><p className="eyebrow">Let’s talk property</p><h2 id="contact-title">Your next move<br />starts with a <em>hello.</em></h2>
            <a className="button button-gold" href={contact.whatsapp("Hello Akesha Real Estate, I would like to enquire about a property.")} target="_blank" rel="noreferrer">WhatsApp our team <span aria-hidden="true">↗</span></a>
          </div>
          <div className="contact-details">
            <div><span>PHONE & WHATSAPP</span><a href={contact.phoneHref}>{contact.phone}</a></div>
            <div><span>EMAIL</span><a href={`mailto:${contact.email}`}>{contact.email}</a></div>
            <div><span>VISIT US</span><p>{contact.address}</p></div>
            <div className="social-links"><a href={contact.instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={contact.facebook} target="_blank" rel="noreferrer">Facebook ↗</a></div>
          </div>
        </div>
        <div className="site-width contact-form-wrap"><EnquiryForm categories={categories ?? []} /></div>
      </section>

    </main>
  );
}
