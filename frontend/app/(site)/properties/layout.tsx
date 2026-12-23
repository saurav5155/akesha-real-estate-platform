import type { Metadata } from "next";

export const metadata: Metadata = { title: "Properties", description: "Search homes, apartments, commercial spaces and rentals in Patna, Bihar." };

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
