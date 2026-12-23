import type { Metadata } from "next";

export const metadata: Metadata = { title: "List your property", description: "Send Akesha Real Estate the details of a property to sell, rent or lease in Patna." };

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
