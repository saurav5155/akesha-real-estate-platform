"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSite } from "@/components/public/SiteFrame";

const links = [
  { href: "/", label: "Home" },
  { href: "/properties", label: "Properties" },
  { href: "/#about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const { contact } = useSite();
  const path = usePathname().replace(/\/$/, "") || "/";
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return <>
    <div className="topline">
      <div className="site-width topline-inner">
        <span>Real estate in Patna, Bihar</span>
        <a href={contact.phoneHref} aria-label={`Call Akesha Real Estate at ${contact.phone}`}>Call us <b>{contact.phone}</b></a>
      </div>
    </div>
    <header className="site-header" onKeyDown={(event) => { if (event.key === "Escape") close(); }}>
      <div className="site-width nav-row">
        <Link className="wordmark" href="/" aria-label="Akesha Real Estate home" onClick={close}><span>AKESHA</span><small>REAL ESTATE</small></Link>
        <button type="button" className="menu-button" aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}<span aria-hidden="true">{open ? "✕" : "☰"}</span></button>
        <nav id="site-navigation" aria-label="Main navigation" data-open={open}>
          {links.map(({ href, label }) => <Link key={href} href={href} aria-current={href === path ? "page" : undefined} onClick={close}>{label}</Link>)}
          <Link className="nav-cta" href="/list-property" aria-current={path === "/list-property" ? "page" : undefined} onClick={close}>List your property</Link>
        </nav>
      </div>
    </header>
  </>;
}
