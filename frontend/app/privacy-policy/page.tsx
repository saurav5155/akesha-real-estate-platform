import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Akesha Real Estate uses information submitted through this website.",
};

export default function PrivacyPolicyPage() {
  return <main className="legal-page"><div className="site-width legal-content">
    <Link className="legal-back" href="/">← Akesha Real Estate</Link>
    <p className="eyebrow dark-eyebrow">Akesha Real Estate</p><h1>Privacy <em>Policy</em></h1>
    <p className="legal-updated">Last updated: 16 December 2026</p>
    <p>When you contact Akesha Real Estate through this website, you may provide your name, mobile number, property interests, preferred location, budget and message. We use these details to respond to your enquiry and coordinate property-related assistance.</p>
    <h2>How information is handled</h2>
    <p>Enquiries and listing requests are stored in the Akesha Real Estate system and are available to authorized administrators who handle those requests. Property photographs and videos may be delivered through ImageKit, our media storage and CDN provider.</p>
    <h2>Your choices</h2>
    <p>Providing enquiry details is optional, but we may be unable to respond without a name and contact number. You may contact us to ask about the information you submitted or request a correction.</p>
    <h2>Contact</h2>
    <p>For privacy questions, contact <a href="mailto:prince@akesha.in">prince@akesha.in</a> or call <a href="tel:+919555104018">+91 95551 04018</a>.</p>
    <p className="legal-review-note">This website privacy notice describes the current enquiry and listing-request flows. Have the final policy reviewed for your business and applicable requirements before production use.</p>
  </div></main>;
}
