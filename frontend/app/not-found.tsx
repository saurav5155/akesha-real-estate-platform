import type { Metadata } from "next";
import Link from "next/link";
import { SiteFrame } from "@/components/public/SiteFrame";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return <SiteFrame><main className="catalog-page"><div className="site-width catalog-content"><div className="catalog-state">
    <h1>We couldn’t find that page.</h1><p>It may have moved, or the link may be incomplete.</p>
    <Link className="button button-dark" href="/properties">Browse properties</Link>
  </div></div></main></SiteFrame>;
}
