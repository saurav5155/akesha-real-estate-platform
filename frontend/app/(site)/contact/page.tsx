"use client";

import { EnquiryForm } from "@/components/public/EnquiryForm";
import { useSite } from "@/components/public/SiteFrame";

export default function ContactPage() {
  const { categories, contact } = useSite();
  return <main className="contact-page"><div className="site-width contact-page-inner"><h1>Let’s talk <em>property.</em></h1><p className="contact-page-copy">Tell us what you are looking for, or about a property you would like to sell, rent or lease.</p><div className="contact-page-grid"><EnquiryForm categories={categories ?? []} /><aside className="contact-page-details"><div><span>Phone & WhatsApp</span><a href={contact.phoneHref}>{contact.phone}</a></div><div><span>Email</span><a href={`mailto:${contact.email}`}>{contact.email}</a></div><div><span>Address</span><p>{contact.address}</p></div><a className="button button-dark" href={contact.whatsapp("Hello Akesha Real Estate, I have a property enquiry.")} target="_blank" rel="noreferrer">WhatsApp our team</a></aside></div></div></main>;
}
