"use client";

import Link from "next/link";
import { useSite } from "@/components/public/SiteFrame";

export function SiteFooter() {
  const { categories, contact } = useSite();
  return <footer className="site-footer">
    <div className="site-width footer-main">
      <div className="footer-brand"><Link className="wordmark footer-wordmark" href="/"><span>AKESHA</span><small>REAL ESTATE</small></Link><p>A unit of {contact.legalName}</p><a href={contact.website} target="_blank" rel="noreferrer">{contact.website.replace(/^https?:\/\/(www\.)?|\/$/g, "")} ↗</a></div>
      <div><h2>Explore</h2><Link href="/properties">All properties</Link>{categories?.map((category) => <Link key={category.id} href={`/properties?categorySlug=${encodeURIComponent(category.slug)}`}>{category.name}</Link>)}<Link href="/list-property">List your property</Link></div>
      <div><h2>Contact</h2><a href={contact.phoneHref}>{contact.phone}</a><a href={`mailto:${contact.email}`}>{contact.email}</a><a href={contact.whatsapp("Hello Akesha Real Estate, I have a property enquiry.")} target="_blank" rel="noreferrer">WhatsApp ↗</a><span>{contact.address}</span></div>
      <div><h2>Follow</h2><a href={contact.instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={contact.facebook} target="_blank" rel="noreferrer">Facebook ↗</a><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-and-conditions">Terms and Conditions</Link><Link href="/admin/login">Admin Login</Link></div>
    </div>
    <div className="site-width footer-bottom"><span>© {new Date().getFullYear()} Akesha Real Estate</span><span>Property listings are subject to availability and review.</span></div>
  </footer>;
}
