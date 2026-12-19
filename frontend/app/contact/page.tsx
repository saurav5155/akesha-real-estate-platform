import type { Metadata } from "next";
import { EnquiryForm } from "@/components/public/EnquiryForm";
import { getCategories, getWebsiteSettings } from "@/lib/public-api";

export const metadata: Metadata = { title: "Contact Akesha Real Estate", description: "Contact Akesha Real Estate in Patna, Bihar about buying, renting, selling or advertising property." };

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [categories, website] = await Promise.all([getCategories(), getWebsiteSettings()]);
  const settings = website?.settings ?? {};
  const phone = settings["public.contact.phone"] || "+91 95551 04018";
  const tel = phone.replace(/[^+\d]/g, "");
  const email = settings["public.contact.email"] || "prince@akesha.in";
  const address = settings["public.contact.address"] || "Surya Palace, Jhaichak More, Parsa, Patna, Bihar 804453";
  const instagram = settings["public.contact.instagram"] || "https://www.instagram.com/akesha.in";
  const facebook = settings["public.contact.facebook"] || "https://www.facebook.com/share/1EutsXaYA9/";
  return <main className="contact-page"><div className="site-width contact-page-inner"><p className="eyebrow dark-eyebrow">{settings["public.business.name"] || "Akesha Real Estate"} · Patna, Bihar</p><h1>Let’s talk <em>property.</em></h1><p className="contact-page-copy">Tell us what you are looking for or share a property you would like to sell, rent or advertise.</p><div className="contact-page-grid"><EnquiryForm categories={categories?.filter((category) => category.active) ?? []} /><aside className="contact-page-details"><div><span>PHONE & WHATSAPP</span><a href={`tel:${tel}`}>{phone}</a></div><div><span>EMAIL</span><a href={`mailto:${email}`}>{email}</a></div><div><span>ADDRESS</span><p>{address}</p></div><div className="contact-page-social"><a href={instagram} target="_blank" rel="noreferrer">Instagram ↗</a><a href={facebook} target="_blank" rel="noreferrer">Facebook ↗</a></div></aside></div></div></main>;
}
