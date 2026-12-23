import type { Metadata } from "next";

export const metadata: Metadata = { title: "Property details", description: "Photos, price and details for a property listed with Akesha Real Estate." };

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
