"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CategoryCard } from "@/components/public/CategoryCard";
import { EnquiryForm } from "@/components/public/EnquiryForm";
import { PropertyCard } from "@/components/public/PropertyCard";
import { PropertyPhoto } from "@/components/public/PropertyPhoto";
import { StickySocialBar } from "@/components/public/StickySocialBar";
import { getCategories, getFeaturedProperties, getProperties, getWebsiteSettings, type Category, type PageResponse, type Property, type WebsiteSettings } from "@/lib/public-api";

const defaultPhone = "+91 95551 04018";
const preferredCategoryOrder = ["residential", "commercial", "flats-apartments", "rental-properties", "warehouse"];
const categoryFallbacks: Record<string, string> = {
  residential: "/images/demo/demo-residential-villa.png",
  commercial: "/images/demo/demo-commercial-showroom.png",
  "flats-apartments": "/images/demo/demo-apartment-living.png",
  "rental-properties": "/images/demo/demo-apartment-living.png",
  warehouse: "/images/demo/demo-commercial-showroom.png",
};

function coverOf(property: Property | undefined) {
  if (!property) return null;
  const cover = property.images.find((image) => image.primary) ?? property.images[0];
  return cover?.thumbnailUrl ?? cover?.deliveryUrl ?? null;
}

function orderedCategories(categories: Category[] | null | undefined) {
  if (!categories) return [];
  return [...categories].filter((category) => category.active).sort((a, b) => {
    const aIndex = preferredCategoryOrder.indexOf(a.slug);
    const bIndex = preferredCategoryOrder.indexOf(b.slug);
    if (aIndex < 0 && bIndex < 0) return a.name.localeCompare(b.name);
    if (aIndex < 0) return 1;
    if (bIndex < 0) return -1;
    return aIndex - bIndex;
  });
}

export default function HomePage() {
  // undefined while loading, null when the service could not be reached.
  const [categories, setCategories] = useState<Category[] | null>();
  const [featured, setFeatured] = useState<PageResponse<Property> | null>();
  const [listings, setListings] = useState<PageResponse<Property> | null>();
  const [website, setWebsite] = useState<WebsiteSettings | null>(null);
  useEffect(() => {
    // Each section appears as soon as its own data arrives.
    void getCategories().then(setCategories);
    void getWebsiteSettings().then(setWebsite);
    void Promise.all([getFeaturedProperties(), getProperties(undefined, 0, 6)]).then(([loadedFeatured, loadedListings]) => {
      setFeatured(loadedFeatured);
      setListings(loadedListings);
    });
  }, []);
  const settings = website?.settings ?? {};
  const phoneDisplay = settings["public.contact.phone"] || defaultPhone;
  const phone = phoneDisplay.replace(/[^+\d]/g, "");
  const whatsappPhone = (settings["public.contact.whatsapp"] || phone).replace(/\D/g, "");
  const whatsapp = `https://wa.me/${whatsappPhone}`;
  const email = settings["public.contact.email"] || "prince@akesha.in";
  const address = settings["public.contact.address"] || "Surya Palace, Jhaichak More, Parsa, Patna, Bihar 804453";
  const instagram = settings["public.contact.instagram"] || "https://www.instagram.com/akesha.in";
  const facebook = settings["public.contact.facebook"] || "https://www.facebook.com/share/1EutsXaYA9/";
  const websiteUrl = settings["public.contact.website"] || "https://www.akesha.in";
  const featuredProperties = featured?.content ?? [];
  const properties = [...featuredProperties, ...(listings?.content ?? []).filter((property) => !featuredProperties.some((item) => item.id === property.id))].slice(0, 6);
  const heroPhoto = "/images/demo/demo-residential-villa.png";
  const activeCategories = orderedCategories(categories);

  return (
    <main>
      <div className="topline">
        <div className="site-width topline-inner">
          <span>Premium Real Estate Services <i aria-hidden="true" /> Patna, Bihar</span>
          <a href={`tel:${phone}`} aria-label={`Call Akesha Real Estate at ${phoneDisplay}`}>Call us <b>{phoneDisplay}</b></a>
        </div>
      </div>

      <header className="site-header">
        <div className="site-width nav-row">
          <a className="wordmark" href="#home" aria-label="Akesha Real Estate home">
            <span>AKESHA</span><small>REAL ESTATE</small>
          </a>
          <nav aria-label="Main navigation">
            <a href="#home">Home</a>
            <a href="#about">About</a>
            <a href="#properties">Properties</a>
            <Link href="/list-property">List Your Property</Link>
            <a href="#contact">Contact</a>
          </nav>
          <Link className="admin-link" href="/admin/login">Admin Login <span aria-hidden="true">↗</span></Link>
        </div>
      </header>

      <section className="hero" id="home" aria-labelledby="home-title">
        <div className="hero-media" aria-hidden="true"><PropertyPhoto source={heroPhoto} alt="" width={1600} className="hero-photo" priority /></div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="site-width hero-content">
          <p className="eyebrow"><span /> A Unit of Akesha Engrossment Pvt. Ltd.</p>
          <h1 id="home-title">Find a property that<br className="hero-title-break" /> defines <em>your lifestyle.</em></h1>
          <p className="hero-copy">Thoughtful guidance to help you explore homes, rentals and commercial property in Patna and beyond.</p>
          <div className="hero-actions">
            <a className="button button-gold" href="#properties">Explore properties <span aria-hidden="true">↗</span></a>
            <Link className="button button-outline" href="/list-property">List your property <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="hero-note"><span /> Clear guidance. Thoughtful property choices.</div>
        </div>
        <div className="hero-side-label">PATNA&nbsp; · &nbsp;BIHAR</div>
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
            <a className="text-link" href="#contact">Talk with our team <span aria-hidden="true">↗</span></a>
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
            <p>Browse active categories and see how many available listings are currently published.</p>
          </div>
          {categories ? <div className="category-grid">
            {activeCategories.map((category, index) => {
              const representative = properties.find((property) => property.category.slug === category.slug && !property.demo);
              return <CategoryCard key={category.id} category={category} index={index}
                imageSource={coverOf(representative) ?? categoryFallbacks[category.slug] ?? "/images/demo/demo-residential-villa.png"} />;
            })}
            {activeCategories.length === 0 && <p className="catalog-inline-state">Our property categories are being updated. Contact our team and we’ll help you find the right listing.</p>}
          </div> : <p className="catalog-inline-state" role="status">{categories === undefined ? "Loading property categories…" : "Property categories are temporarily unavailable. Please check back shortly."}</p>}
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
          </div> : featured === undefined ? <p className="results-count" role="status">Loading available properties…</p> : <div className="empty-listings">
            <span className="empty-icon" aria-hidden="true">⌂</span>
            <h3>{featured || listings ? "New property opportunities are on the way." : "Property listings are temporarily unavailable."}</h3>
            <p>{featured || listings ? "There are no published properties right now. Contact our team for current availability." : "Please contact our team while we reconnect to the listings service."}</p>
            <a className="button button-dark" href={`${whatsapp}?text=${encodeURIComponent("Hello Akesha Real Estate, please share current property availability.")}`} target="_blank" rel="noreferrer">Ask about availability <span aria-hidden="true">↗</span></a>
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
            <a className="button button-gold" href={`${whatsapp}?text=${encodeURIComponent("Hello Akesha Real Estate, I would like to enquire about a property.")}`} target="_blank" rel="noreferrer">WhatsApp our team <span aria-hidden="true">↗</span></a>
          </div>
          <div className="contact-details">
            <div><span>PHONE & WHATSAPP</span><a href={`tel:${phone}`}>{phoneDisplay}</a></div>
            <div><span>EMAIL</span><a href={`mailto:${email}`}>{email}</a></div>
            <div><span>VISIT US</span><p>{address}</p></div>
            <div className="social-links"><a href={instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={facebook} target="_blank" rel="noreferrer">Facebook ↗</a></div>
          </div>
        </div>
        <div className="site-width contact-form-wrap"><EnquiryForm categories={activeCategories} /></div>
      </section>

      <footer className="site-footer">
        <div className="site-width footer-main">
          <div className="footer-brand"><a className="wordmark footer-wordmark" href="#home"><span>AKESHA</span><small>REAL ESTATE</small></a><p>A unit of {settings["public.business.legalName"] || "Akesha Engrossment Pvt. Ltd."}</p><a href={websiteUrl} target="_blank" rel="noreferrer">akesha.in ↗</a></div>
          <div><h2>Explore</h2><Link href="/properties">All properties</Link><Link href="/list-property">List your property</Link>{activeCategories.map((category) => <Link key={category.id} href={`/properties?categorySlug=${encodeURIComponent(category.slug)}`}>{category.name}</Link>)}</div>
          <div><h2>Contact</h2><a href={`tel:${phone}`}>{phoneDisplay}</a><a href={`mailto:${email}`}>{email}</a><a href={`${whatsapp}?text=${encodeURIComponent("Hello Akesha Real Estate, I have a property enquiry.")}`} target="_blank" rel="noreferrer">WhatsApp ↗</a><span>{address}</span></div>
          <div><h2>Follow</h2><a href={instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={facebook} target="_blank" rel="noreferrer">Facebook ↗</a><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-and-conditions">Terms and Conditions</Link><Link className="footer-admin-link" href="/admin/login">Admin Login</Link></div>
        </div>
        <div className="site-width footer-bottom"><span>© {new Date().getFullYear()} Akesha Real Estate</span><span>Property listings are subject to availability and review.</span></div>
      </footer>
      <StickySocialBar instagram={instagram} facebook={facebook} whatsapp={whatsapp} />
    </main>
  );
}
