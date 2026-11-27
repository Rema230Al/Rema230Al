"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { revealOnScroll } from "@/lib/reveal";
import { scrollToTarget } from "@/lib/scroll";
import { onOpenProject } from "@/lib/projects";
import { PROJECTS } from "@/data/content";
import type { PlanetSlug } from "@/data/planets";
import SectionHeading from "@/components/ui/SectionHeading";
import s from "./Projects.module.css";

// each project's planet colour (the site's planet colours, as in Contact), by its planet in content.ts
const PLANET_COLOR: Partial<Record<PlanetSlug, string>> = {
  neptune: "#5a86ff",
  mars: "#ff9f7a",
  saturn: "#f5e3bb",
  earth: "#a8f0f5",
};

/** The name as words, so long names can wrap between words on small screens. */
function Name({ title }: { title: string }) {
  const words = title.toUpperCase().split(" ");
  return words.map((w, i) => (
    <span key={i}>
      <span className={s.word}>{w}</span>
      {i < words.length - 1 && " "}
    </span>
  ));
}

/**
 * Editorial index: one project per row with its name set huge. One project is open at a time;
 * its row unfolds into an exhibit (screenshot in a planetary-atmosphere frame + the story).
 */
export default function Projects() {
  const head = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<string>(PROJECTS.items[0].id);
  const first = useRef(true);

  useGSAP(() => revealOnScroll(head.current!), { scope: head });

  // links elsewhere (Beyond the Code) can open a row
  useEffect(() => onOpenProject(setOpen), []);

  // the list's height changes when a row opens or closes: re-measure the scroll triggers below it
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
      <div aria-hidden className={s.nebula} />
      <svg aria-hidden className={s.orbit} viewBox="0 0 1000 600" preserveAspectRatio="none">
        <ellipse cx="500" cy="300" rx="590" ry="170" transform="rotate(-14 500 300)" vectorEffect="non-scaling-stroke" />
      </svg>

      <div ref={head} className={s.head}>
        <SectionHeading chapter={PROJECTS.chapter} title={PROJECTS.title} desc={PROJECTS.desc} />
      </div>

      <ul className={s.list}>
        {PROJECTS.items.map((p) => {
          const isOpen = p.id === open;
          // the longest word, in ems at the open (heavy) weight: lets phones size the name to fit
          const em = Math.max(...p.title.split(" ").map((w) => w.length)) * 0.72;
          return (
            <li
              key={p.id}
              id={p.id}
              className={s.item}
              data-open={isOpen || undefined}
              style={{ "--pc": PLANET_COLOR[p.planet] ?? "#a8f0f5", "--em": em } as CSSProperties}
            >
              <span aria-hidden className={s.travel} />
              <h3 className={s.rowHeading}>
                <button
                  type="button"
                  className={s.row}
                  aria-expanded={isOpen}
                  aria-controls={`exhibit-${p.id}`}
                  onClick={() => setOpen(isOpen ? "" : p.id)}
                >
                  <span className={s.name}>
                    <span className={s.nameOutline}>
                      <Name title={p.title} />
                    </span>
                    <span aria-hidden className={s.nameSolid}>
                      <Name title={p.title} />
                    </span>
                  </span>
                  <span className={s.kind}>{p.category}</span>
                  <span aria-hidden className={s.toggle}>
                    <span className={s.toggleRing} />
                    <span className={s.toggleSat}>
                      <span className={s.toggleSatX}>
                        <span className={s.toggleSatY} />
                      </span>
                    </span>
                  </span>
                </button>
              </h3>

              <div id={`exhibit-${p.id}`} className={s.exhibit} hidden={!isOpen}>
                <div className={s.frame}>
                  <div className={s.shot}>
                    {p.image && (
                      <Image
                        src={p.image.src}
                        width={p.image.width}
                        height={p.image.height}
                        alt={`${p.title} screenshot`}
                        sizes="(max-width: 900px) 100vw, 50vw"
                      />
                    )}
                    {p.shots && (
                      // several screenshots overlapped, like the device mockups of the other projects
                      <div className={s.collage}>
                        {p.shots.map((m) => (
                          <figure key={m.src} className={s.collageItem}>
                            <Image src={m.src} width={m.width} height={m.height} alt={m.alt} sizes="(max-width: 900px) 80vw, 40vw" />
                            {m.caption && <figcaption className={s.caption}>{m.caption}</figcaption>}
                          </figure>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className={s.story}>
                  {p.role && <p className={s.award}>{p.role}</p>}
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
                      className={s.linkFilled}
                    >
                      View code
                    </a>
                    )}
                    {p.website && (
                      <a
                        href={p.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Visit ${p.title} live website, opens in new tab`}
                        className={s.linkOutline}
                      >
                        Visit site
                      </a>
                    )}
                    {p.shots?.map(
                      (m, k) =>
                        m.link && (
                          <a
                            key={m.src}
                            href={m.link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Try the ${m.link.label}, opens in new tab`}
                            className={k === 0 ? s.linkFilled : s.linkOutline}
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
    </section>
  );
}
