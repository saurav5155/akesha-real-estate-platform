"use client";

import { ListingRequestForm } from "@/components/public/ListingRequestForm";
import { useSite } from "@/components/public/SiteFrame";
import { FormSkeleton } from "@/components/public/Skeletons";

export default function ListPropertyPage() {
  const { categories, contact } = useSite();
  return <main className="contact-page"><div className="site-width contact-page-inner listing-request-page"><h1>List your property <em>with Akesha.</em></h1><p className="contact-page-copy">Send us the details of your land, plot, shop or home for sale, rent or lease. Our team reviews every request before publishing it.</p>
    {categories?.length ? <ListingRequestForm categories={categories} /> : categories === undefined ? <FormSkeleton /> : <div className="catalog-state"><h2>The form couldn’t be loaded.</h2><p>Send us the details on WhatsApp and we’ll take it from there.</p><a className="button button-dark" href={contact.whatsapp("Hello Akesha Real Estate, I would like to list my property.")} target="_blank" rel="noreferrer">WhatsApp our team</a></div>}
    <p className="listing-review-note">Submitting a request does not guarantee publication. Our team may call you to confirm ownership and listing details.</p>
  </div></main>;
}
