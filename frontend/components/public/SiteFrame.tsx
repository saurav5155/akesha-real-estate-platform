"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { StickySocialBar } from "@/components/public/StickySocialBar";
import { getCategories, getWebsiteSettings, type Category } from "@/lib/public-api";
import { siteContact } from "@/lib/site-contact";

type SiteData = {
  /** Active categories. undefined while loading, null when the service could not be reached. */
  categories: Category[] | null | undefined;
  contact: ReturnType<typeof siteContact>;
};

const SiteContext = createContext<SiteData>({ categories: undefined, contact: siteContact() });
export const useSite = () => useContext(SiteContext);

const preferredOrder = ["residential", "commercial", "flats-apartments", "rental-properties", "warehouse"];
function rank(category: Category) {
  const index = preferredOrder.indexOf(category.slug);
  return index < 0 ? preferredOrder.length : index;
}

/** Header, footer and the data every public page shares. It stays mounted between pages, so it loads once per visit. */
export function SiteFrame({ children }: Readonly<{ children: React.ReactNode }>) {
  const [categories, setCategories] = useState<Category[] | null>();
  const [settings, setSettings] = useState<Record<string, string>>();
  useEffect(() => {
    void getCategories().then((loaded) => setCategories(loaded && loaded.filter((category) => category.active).sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))));
    void getWebsiteSettings().then((loaded) => setSettings(loaded?.settings));
  }, []);
  const site = useMemo(() => ({ categories, contact: siteContact(settings) }), [categories, settings]);

  return <SiteContext.Provider value={site}>
    <a className="skip-link" href="#content">Skip to content</a>
    <SiteHeader />
    <div id="content">{children}</div>
    <SiteFooter />
    <StickySocialBar />
  </SiteContext.Provider>;
}
