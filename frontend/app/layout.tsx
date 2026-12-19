import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Akesha Real Estate | Patna",
    template: "%s | Akesha Real Estate",
  },
  description: "Explore homes, apartments, commercial spaces and rentals with Akesha Real Estate in Patna, Bihar.",
  openGraph: {
    title: "Akesha Real Estate | Patna",
    description: "Property guidance and available listings in Patna, Bihar.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
