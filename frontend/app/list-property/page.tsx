"use client";

import { useEffect, useState } from "react";
import { ListingRequestForm } from "@/components/public/ListingRequestForm";
import { getCategories, type Category } from "@/lib/public-api";

export default function ListPropertyPage() {
  const [categories, setCategories] = useState<Category[] | null>();
  useEffect(() => { getCategories().then(setCategories); }, []);
  return <main className="contact-page"><div className="site-width contact-page-inner listing-request-page"><p className="eyebrow dark-eyebrow">FOR PROPERTY OWNERS · PATNA, BIHAR</p><h1>List your property <em>with Akesha.</em></h1><p className="contact-page-copy">Send us the details of your land, plot, shop or property for sale, rent or lease. Every request is reviewed by our team before it can be published.</p>
    {categories?.length ? <ListingRequestForm categories={categories.filter((category) => category.active)} /> : categories === undefined ? <p role="status">Loading the listing form…</p> : <p className="enquiry-error" role="alert">The listing form is unavailable while the property service is offline. Please <a href="https://wa.me/919555104018?text=Hello%20Akesha%20Real%20Estate%2C%20I%20would%20like%20to%20list%20my%20property.">contact us on WhatsApp</a>.</p>}
    <p className="listing-review-note">Submitting a request does not guarantee publication. Our team may call you to confirm ownership and listing details.</p>
  </div></main>;
}
