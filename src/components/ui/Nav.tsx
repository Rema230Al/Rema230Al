"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { NAV_LINKS } from "@/data/content";
import { scrollToTarget } from "@/lib/scroll";
import FlipBadge from "./FlipBadge";
import s from "./Nav.module.css";

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    scrollToTarget(id === "hero" ? 0 : `#${id}`, 2.4);
  };

  const links = NAV_LINKS.map((l) => (
    <a key={l.id} href={`#${l.id}`} onClick={go(l.id)}>
      {l.label}
    </a>
  ));

  return (
    <header className={s.header}>
      <div className={s.bar} data-small={scrolled || undefined}>
        <a href="#hero" onClick={go("hero")} aria-label="Remas Alsulami, home">
          <FlipBadge />
        </a>
        <nav aria-label="Main navigation" className={s.links}>
          {links}
        </nav>
        <button type="button" className={s.menu} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
      </div>
      <nav id="menu" aria-label="Menu" className={s.sheet} data-open={open || undefined}>
        {links}
      </nav>
    </header>
  );
}
