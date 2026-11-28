"use client";

import { scrollToTarget } from "@/lib/scroll";
import { BRAND } from "@/data/content";

export default function Nav() {
  return (
    <header className="site-nav">
      <a
        href="#hero"
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget(0, 2.4);
        }}
        className="site-brand"
        aria-label={`${BRAND.first} ${BRAND.last}, home`}
      >
        {BRAND.first[0]}
        {BRAND.last[0]}
      </a>
    </header>
  );
}
