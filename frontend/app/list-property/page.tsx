import type { Metadata } from "next";
import { ListingRequestForm } from "@/components/public/ListingRequestForm";
import { getCategories } from "@/lib/public-api";

export const metadata: Metadata = { title: "List your property", description: "Submit your property to Akesha Real Estate for review and possible listing." };
export const dynamic = "force-dynamic";

export default async function ListPropertyPage() {
  const categories = await getCategories();
  return <main className="contact-page"><div className="site-width contact-page-inner listing-request-page"><p className="eyebrow dark-eyebrow">FOR PROPERTY OWNERS · PATNA, BIHAR</p><h1>List your property <em>with Akesha.</em></h1><p className="contact-page-copy">Send us the details of your land, plot, shop or property for sale, rent or lease. Every request is reviewed by our team before it can be published.</p>
    {categories?.length ? <ListingRequestForm categories={categories.filter((category) => category.active)} /> : <p className="enquiry-error" role="alert">The listing form is unavailable right now. Please contact us on WhatsApp.</p>}
    <p className="listing-review-note">Submitting a request does not guarantee publication. Our team may call you to confirm ownership and listing details.</p>
  </div></main>;
}
