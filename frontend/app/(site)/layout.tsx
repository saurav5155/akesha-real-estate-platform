import { SiteFrame } from "@/components/public/SiteFrame";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteFrame>{children}</SiteFrame>;
}
