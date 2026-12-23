import type { Metadata } from "next";

export const metadata: Metadata = { title: "Contact", description: "Call, WhatsApp or send an enquiry to Akesha Real Estate in Patna, Bihar." };

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
