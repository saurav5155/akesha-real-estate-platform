import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms for using the Akesha Real Estate website and property listings.",
};

export default function TermsAndConditionsPage() {
  return <main className="legal-page"><div className="site-width legal-content">
    <Link className="legal-back" href="/">← Akesha Real Estate</Link>
    <p className="eyebrow dark-eyebrow">Akesha Real Estate</p><h1>Terms and <em>Conditions</em></h1>
    <p className="legal-updated">Last updated: 16 December 2026</p>
    <p>This website provides information about property listings and a way to contact Akesha Real Estate. Listing details are supplied for general information and should be confirmed with our team before you make a decision.</p>
    <h2>Availability and listing details</h2>
    <p>Property availability, price and other details may change. A listing or enquiry does not reserve a property or create a sale, rental or lease agreement.</p>
    <h2>Owner listing requests</h2>
    <p>Submitting a property does not automatically publish it. Akesha Real Estate reviews requests and may contact the owner to confirm details before deciding whether to publish a listing.</p>
    <h2>Contact</h2>
    <p>For questions about a listing or these terms, contact <a href="mailto:prince@akesha.in">prince@akesha.in</a> or call <a href="tel:+919555104018">+91 95551 04018</a>.</p>
    <p className="legal-review-note">Have these terms reviewed for your business and applicable requirements before production use.</p>
  </div></main>;
}
