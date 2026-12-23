"use client";

import { useEffect, useState } from "react";

/** Placeholders shaped like the content they stand in for, so the page doesn't jump when the data arrives. */
function Loading({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  // The Google Sheet can take several seconds to answer, so say so rather than look stuck.
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, []);
  return <div><p className="loader" role="status">
    <svg viewBox="0 0 48 48" aria-hidden="true"><path pathLength="1" d="M5 24 24 7l19 17M11 19v22h26V19M20 41V29h8v12" /></svg>
    <span>{slow ? "Still loading. This can take a few more seconds…" : label}</span>
  </p><div className={className} aria-hidden="true">{children}</div></div>;
}
const times = (count: number) => Array.from({ length: count }, (_, index) => index);

export function CategorySkeletons({ count = 6 }: { count?: number }) {
  return <Loading label="Loading property categories…" className="category-grid">
    {times(count).map((index) => <div className="category-card skeleton-dark" key={index}><i className="skeleton" style={{ width: 24 }} /><div><i className="skeleton skeleton-title" /><i className="skeleton" style={{ width: "45%" }} /></div></div>)}
  </Loading>;
}

export function PropertySkeletons({ count = 3 }: { count?: number }) {
  return <Loading label="Finding available properties…" className="property-grid">
    {times(count).map((index) => <div className="listing-card" key={index}><div className="listing-card-image skeleton" /><div className="listing-card-copy"><i className="skeleton" style={{ width: "50%" }} /><i className="skeleton skeleton-title" /><i className="skeleton" /><i className="skeleton" style={{ width: "35%" }} /></div></div>)}
  </Loading>;
}

export function PropertyDetailSkeleton() {
  return <Loading label="Loading property…">
    <i className="skeleton" style={{ width: 160 }} /><i className="skeleton skeleton-title" style={{ height: 48 }} /><div className="skeleton skeleton-photo" />
    <i className="skeleton" /><i className="skeleton" /><i className="skeleton" style={{ width: "60%" }} />
  </Loading>;
}

export function FormSkeleton() {
  return <Loading label="Loading the form…" className="public-enquiry-form skeleton-dark">
    {times(5).map((index) => <div key={index}><i className="skeleton" style={{ width: 110 }} /><i className="skeleton skeleton-field" /></div>)}
  </Loading>;
}
