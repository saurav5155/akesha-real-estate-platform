"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useSite } from "@/components/public/SiteFrame";

/** Address of the properties page for a filter form, leaving out anything not filled in. */
export function searchHref(form: HTMLFormElement) {
  const params = new URLSearchParams();
  for (const [name, value] of new FormData(form)) if (typeof value === "string" && value.trim()) params.set(name, value.trim());
  return params.size ? `/properties?${params}` : "/properties";
}

export function PropertySearch() {
  const router = useRouter();
  const { categories } = useSite();
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); router.push(searchHref(event.currentTarget)); }

  return <form className="hero-search" role="search" aria-label="Find a property" onSubmit={submit}>
    <label>I want to<select name="offerType" defaultValue=""><option value="">Buy, rent or lease</option><option value="SALE">Buy</option><option value="RENT">Rent</option><option value="LEASE">Lease</option></select></label>
    <label>Property type<select name="categorySlug" defaultValue=""><option value="">Any type</option>{categories?.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}</select></label>
    <label>Location<input name="location" maxLength={100} placeholder="Area in Patna" /></label>
    <button className="button button-gold">Search</button>
  </form>;
}
