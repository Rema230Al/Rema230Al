"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { Walker } from "./Character";
import Image from "next/image";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { revealOnScroll } from "@/lib/reveal";
import { pad2 } from "@/lib/format";
import { PROJECTS } from "@/data/content";
import SectionHeading from "@/components/ui/SectionHeading";
import ProjectDemo from "./ProjectDemo";
import s from "./Projects.module.css";

const TOTAL = pad2(PROJECTS.items.length);

function Name({ title }: { title: string }) {
  const words = title.split(" ");
  return words.map((w, i) => (
    <span key={i}>
      <span className={s.word}>{w}</span>
      {i < words.length - 1 && " "}
    </span>
  ));
}

export default function Projects() {
  const head = useRef<HTMLDivElement>(null);
  const rows = useRef<Record<string, HTMLButtonElement | null>>({});
  const opening = useRef<{ id: string; top: number } | null>(null);
  const [open, setOpen] = useState("");
  const first = useRef(true);

  const { contextSafe } = useGSAP(() => revealOnScroll(head.current!), { scope: head });

  useGSAP(() => {
    if (prefersReducedNow()) return;
    const walker = head.current!.querySelector(".mascot-projects")!;
    const walk = gsap.timeline({
      scrollTrigger: { trigger: head.current, start: "top bottom", end: "center 48%", scrub: 0.35 },
      defaults: { ease: "none" },
    });
    walk.from(walker, { xPercent: -95, opacity: 0, duration: 2 }, 0);
    for (const [leg, angle] of [["back", 34], ["front", -34]] as const) {
      walk.fromTo(walker.querySelector(`[data-${leg}-leg]`),
        { rotation: angle, svgOrigin: "0 0" },
        { rotation: -angle, duration: 1, repeat: 1, yoyo: true, ease: "sine.inOut" }, 0);
    }
    walk.fromTo(walker.querySelector("[data-stride]"), { y: 44 },
      { y: 0, duration: 0.5, repeat: 3, yoyo: true, ease: "sine.inOut" }, 0);
  }, { scope: head });

  const toggle = (id: string) => {
    if (id === open) {
      setOpen("");
      return;
    }
    opening.current = { id, top: rows.current[id]!.getBoundingClientRect().top };
    setOpen(id);
  };

  const bringIntoView = contextSafe((row: HTMLElement) => {
    const nav = document.querySelector(".site-nav")?.getBoundingClientRect().bottom ?? 0;
    gsap.to(window, {
      duration: prefersReducedNow() ? 0 : 0.9,
      ease: "power2.inOut",
      scrollTo: { y: row, offsetY: nav + 12, autoKill: true },
    });
  });

  useLayoutEffect(() => {
    const target = opening.current;
    if (!target) return;
    opening.current = null;
    const row = rows.current[target.id]!;
    window.scrollBy(0, row.getBoundingClientRect().top - target.top);
    bringIntoView(row);
  }, [open, bringIntoView]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 850);
    return () => window.clearTimeout(t);
  }, [open]);

  return (
    <section id="projects" aria-label="Projects section" className={s.projects}>
      <div className={s.paper}>
        <div ref={head} className={s.head}>
          <SectionHeading chapter={PROJECTS.chapter} title={PROJECTS.title} desc={PROJECTS.desc} />
          <Walker />
          <p className={s.count}>{TOTAL} sheets</p>
        </div>

        <ul className={s.list}>
          {PROJECTS.items.map((p, i) => {
            const isOpen = p.id === open;
            const em = Math.max(...p.title.split(" ").map((w) => w.length)) * 0.62;
            return (
              <li key={p.id} id={p.id} className={s.item} data-open={isOpen || undefined} style={{ "--em": em } as CSSProperties}>
                <h3 className={s.rowHeading}>
                  <button
                    ref={(el) => {
                      rows.current[p.id] = el;
                    }}
                    type="button"
                    className={s.row}
                    aria-expanded={isOpen}
                    aria-controls={`exhibit-${p.id}`}
                    onClick={() => toggle(p.id)}
                  >
                    <span className={s.no}>{pad2(i + 1)}</span>
                    <span className={s.name}>
                      <Name title={p.title} />
                    </span>
                    <span className={s.kind}>{p.category}</span>
                    <span aria-hidden className={s.toggle} />
                  </button>
                </h3>

                <div id={`exhibit-${p.id}`} className={s.exhibit} hidden={!isOpen}>
                  <div className={`ticks ${s.sheet}`}>
                    <div className={s.shot}>
                      {p.image && (
                        <Image
                          src={p.image.src}
                          width={p.image.width}
                          height={p.image.height}
                          alt={`${p.title} screenshot`}
                          sizes="(max-width: 900px) 100vw, 60vw"
                        />
                      )}
                      {p.video && <ProjectDemo video={p.video} active={isOpen} />}
                      {p.shots && (
                        <div className={s.collage}>
                          {p.shots.map((m) => (
                            <figure key={m.src} className={s.collageItem}>
                              <Image src={m.src} width={m.width} height={m.height} alt={m.alt} sizes="(max-width: 900px) 80vw, 45vw" />
                              {m.caption && <figcaption className={s.caption}>{m.caption}</figcaption>}
                            </figure>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className={s.strip}>
                      <div>{p.title}</div>
                      <div>
                        <small>Type</small>
                        {p.category}
                      </div>
                      <div>
                        <small>Sheet</small>
                        {pad2(i + 1)} / {TOTAL}
                      </div>
                    </div>
                  </div>

                  <div className={`ticks ${s.story}`}>
                    {p.role && <p className={s.role}>{p.role}</p>}
                    {p.award && <p className={s.award}>{p.award}</p>}
                    <p className={s.summary}>{p.desc}</p>
                    {p.tags.length > 0 && (
                      <p className={s.stack}>
                        <span className="sr-only">Built with: </span>
                        {p.tags.join(" / ")}
                      </p>
                    )}
                    {p.stats && <p className={s.stack}>{p.stats.join(" / ")}</p>}
                    <p className={s.links}>
                      {p.github && (
                        <a
                          href={p.github}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`View ${p.title} source code on GitHub, opens in new tab`}
                        >
                          View code
                        </a>
                      )}
                      {p.website && (
                        <a href={p.website} target="_blank" rel="noopener noreferrer" aria-label={`Visit ${p.title} live website, opens in new tab`}>
                          Visit site
                        </a>
                      )}
                      {p.shots?.map(
                        (m) =>
                          m.link && (
                            <a
                              key={m.src}
                              href={m.link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Try the ${m.link.label}, opens in new tab`}
                            >
                              {m.link.label} ↗
                            </a>
                          ),
                      )}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
