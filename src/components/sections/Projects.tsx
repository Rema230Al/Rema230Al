"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { revealOnScroll } from "@/lib/reveal";
import { PLANET_COLOR } from "@/lib/planets";
import { scrollToTarget } from "@/lib/scroll";
import { PROJECTS } from "@/data/content";
import SectionHeading from "@/components/ui/SectionHeading";
import ProjectDemo from "./ProjectDemo";
import s from "./Projects.module.css";

function Name({ title }: { title: string }) {
  const words = title.toUpperCase().split(" ");
  return words.map((w, i) => (
    <span key={i}>
      <span className={s.word}>
        {[...w].map((letter, k) => (
          <span key={k} className={s.letter}>
            {letter}
          </span>
        ))}
      </span>
      {i < words.length - 1 && " "}
    </span>
  ));
}

/**
 * Editorial index: one project per row with its name set huge. One project is open at a time;
 * its row unfolds into an exhibit (screenshot + the story).
 */
export default function Projects() {
  const root = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState("");
  const first = useRef(true);

  useGSAP(() => revealOnScroll(head.current!), { scope: head });

  useGSAP(
    () => {
      if (prefersReducedNow()) return;
      const entrances = new Map(
        gsap.utils.toArray<HTMLElement>("li", list.current).map((item) => {
          const q = gsap.utils.selector(item);
          const entrance = gsap
            .timeline({ paused: true })
            .from(item, { "--rule": 0, duration: 0.9, ease: "power3.inOut" }, 0)
            .from(q(`.${s.nameOutline} .${s.letter}`), { scaleY: 0, force3D: false, duration: 0.9, ease: "expo.out", stagger: 0.028 }, 0.2)
            .from(q("[data-detail]"), { opacity: 0, duration: 0.5 }, 0.55);
          return [item as Element, entrance];
        }),
      );
      ScrollTrigger.batch([...entrances.keys()], {
        start: "top 92%",
        onEnter: (items) =>
          items
            .map((item) => entrances.get(item)!)
            .filter((entrance) => !entrance.progress())
            .forEach((entrance, i) => entrance.delay(i * 0.13).restart(true)),
      });
      ScrollTrigger.create({ trigger: list.current, onLeaveBack: () => entrances.forEach((entrance) => entrance.pause(0)) });
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root.current, start: "bottom bottom", end: "+=100%", pin: true, pinSpacing: false, scrub: true },
        })
        .to([head.current, list.current], { y: -120, duration: 0.45 })
        .to(root.current, { opacity: 0, duration: 0.45 }, 0)
        .set({}, {}, 1);
    },
    { scope: root },
  );

  // the list's height changes when a row opens or closes: re-measure the scroll triggers below it
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 850);
    return () => window.clearTimeout(t);
  }, [open]);

  const toggle = (id: string) => {
    const opening = id !== open;
    const item = document.getElementById(id)!;
    const before = item.getBoundingClientRect().top;
    flushSync(() => setOpen(opening ? id : ""));
    if (!opening) return;

    ScrollTrigger.refresh();
    scrollToTarget(window.scrollY + item.getBoundingClientRect().top - before, 0);

    const page = root.current!.closest("section")!.getBoundingClientRect().top + window.scrollY;
    const place = item.getBoundingClientRect().top - root.current!.getBoundingClientRect().top - Number(gsap.getProperty(list.current, "y"));
    scrollToTarget(page + place - parseFloat(getComputedStyle(item).scrollMarginTop), prefersReducedNow() ? 0 : 0.8);
  };

  return (
    <section id="projects" aria-label="Projects section">
      <div ref={root} className={s.projects}>
        <div aria-hidden className={s.nebula} />
        <svg aria-hidden className={s.orbit} viewBox="0 0 1000 600" preserveAspectRatio="none">
          <ellipse cx="500" cy="300" rx="590" ry="170" transform="rotate(-14 500 300)" vectorEffect="non-scaling-stroke" />
        </svg>

        <div ref={head} className={s.head}>
          <SectionHeading chapter={PROJECTS.chapter} title={PROJECTS.title} desc={PROJECTS.desc} />
        </div>

        <ul ref={list} className={s.list}>
          {PROJECTS.items.map((p) => {
            const isOpen = p.id === open;
            return (
              <li
                key={p.id}
                id={p.id}
                className={s.item}
                data-open={isOpen || undefined}
                style={{ "--pc": PLANET_COLOR[p.planet] } as CSSProperties}
              >
                <span aria-hidden className={s.travel} />
                <h3 className={s.rowHeading}>
                  <button
                    type="button"
                    className={s.row}
                    aria-expanded={isOpen}
                    aria-controls={`exhibit-${p.id}`}
                    onClick={() => toggle(p.id)}
                  >
                    <span className="sr-only">{p.title}</span>
                    <span aria-hidden className={s.name}>
                      <span className={s.nameOutline}>
                        <Name title={p.title} />
                      </span>
                      <span className={s.nameSolid}>
                        <Name title={p.title} />
                      </span>
                    </span>
                    <span data-detail className={s.kind}>{p.category}</span>
                    <span aria-hidden data-detail className={s.toggle}>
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
                      {p.video && <ProjectDemo video={p.video} />}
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
                      <a href={p.award.href} target="_blank" rel="noopener noreferrer" className={s.award}>
                        {p.award.label}
                      </a>
                    )}
                    {p.desc.map((paragraph) => (
                      <p key={paragraph} className={s.summary}>
                        {paragraph}
                      </p>
                    ))}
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
      </div>
    </section>
  );
}
