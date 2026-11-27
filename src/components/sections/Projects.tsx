"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { revealOnScroll } from "@/lib/reveal";
import { scrollToTarget } from "@/lib/scroll";
import { onOpenProject } from "@/lib/projects";
import { pad2 } from "@/lib/format";
import { PROJECTS } from "@/data/content";
import SectionHeading from "@/components/ui/SectionHeading";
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
  const [open, setOpen] = useState<string>(PROJECTS.items[0].id);
  const first = useRef(true);

  const { contextSafe } = useGSAP(() => revealOnScroll(head.current!), { scope: head });

  useEffect(() => onOpenProject(setOpen), []);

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
                  <div className={s.sheet}>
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

                  <div className={s.story}>
                    {p.role && <p className={s.role}>{p.role}</p>}
                    {p.award && (
                      <a
                        href="#beyond"
                        className={s.award}
                        onClick={(e) => {
                          e.preventDefault();
                          scrollToTarget("#beyond", 2);
                        }}
                      >
                        {p.award}
                      </a>
                    )}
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
