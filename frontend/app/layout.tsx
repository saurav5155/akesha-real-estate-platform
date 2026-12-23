import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Akesha Real Estate | Patna",
    template: "%s | Akesha Real Estate",
  },
  description: "Explore homes, apartments, commercial spaces and rentals with Akesha Real Estate in Patna, Bihar.",
  openGraph: {
    title: "Akesha Real Estate | Patna",
    description: "Property guidance and available listings in Patna, Bihar.",
    type: "website",
    images: [{ url: `${siteUrl}/images/share.jpg`, width: 1200, height: 630, alt: "A modern home in a residential street" }],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
