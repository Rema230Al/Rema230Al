"use client";

import { useState } from "react";
import { scrollToTarget } from "@/lib/scroll";
import { BRAND, NAV_LINKS } from "@/data/content";

export default function Nav() {
  const [open, setOpen] = useState(false);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(id === "hero" ? 0 : `#${id}`, 2.4);
  };

  return (
    <header className="site-nav" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <a href="#hero" onClick={go("hero")} className="site-brand" aria-label={`${BRAND.first} ${BRAND.last}, home`}>
        {BRAND.first[0]}
        {BRAND.last[0]}
      </a>
      <nav aria-label="Main navigation" className="site-menu">
        <button type="button" className="site-menu-button" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
          Menu
        </button>
        <ul id="site-menu" hidden={!open} className="site-menu-list">
          {NAV_LINKS.map((l) => (
            <li key={l.id}>
              <a href={`#${l.id}`} onClick={go(l.id)}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
