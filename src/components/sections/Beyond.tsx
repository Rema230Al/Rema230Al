"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import Image from "next/image";
import { useGSAP } from "@/lib/gsap";
import { revealOnScroll } from "@/lib/reveal";
import { scrollToTarget } from "@/lib/scroll";
import { BEYOND } from "@/data/content";
import { openProject } from "@/lib/projects";
import SectionHeading from "@/components/ui/SectionHeading";
import Lightbox from "@/components/ui/Lightbox";
import s from "./Beyond.module.css";

// one planet colour per item, in BEYOND.items order (the site's planet colours, as in Contact)
const COLORS = ["#f5e3bb", "#5a86ff", "#ff9f7a"];

/** One item at a time: pill tabs switch between the award, the leadership role and the hackathon. */
export default function Beyond() {
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const n = BEYOND.items.length;

  useGSAP(() => revealOnScroll(root.current!), { scope: root });

  // Left / Right (and Home / End) move between tabs and select them
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const moves: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: n - 1 };
    if (!(e.key in moves)) return;
    e.preventDefault();
    const next = (moves[e.key] + n) % n;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section ref={root} id="beyond" aria-label="Beyond the code section" className={s.beyond}>
      <SectionHeading chapter={BEYOND.chapter} title={BEYOND.title} />

      <div role="tablist" aria-label="Beyond the code" className={`rv-fade ${s.tabs}`}>
        {BEYOND.items.map((item, i) => (
          <button
            key={item.title}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`bx-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`bx-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={onKey}
            className={s.tab}
            style={{ "--c": COLORS[i] } as CSSProperties}
          >
            <span aria-hidden className={s.dot} />
            {item.tab}
            <span className={s.tabDate}>{item.date}</span>
          </button>
        ))}
      </div>

      {BEYOND.items.map((item, i) => (
        <div
          key={item.title}
          role="tabpanel"
          id={`bx-panel-${i}`}
          aria-labelledby={`bx-tab-${i}`}
          hidden={i !== active}
          className={s.panel}
          style={{ "--c": COLORS[i] } as CSSProperties}
        >
          <Lightbox {...item.image}>
            {(open) => (
              <>
                <div className={s.text}>
                  <p className="label">
                    {item.kind} · {item.date}
                  </p>
                  <h3 className={s.title}>{item.title}</h3>
                  <p className={s.desc}>{item.text}</p>
                  <div className={s.actions}>
                    {item.link && (
                      <a
                        href={item.link.href}
                        className={s.btnFilled}
                        onClick={(e) => {
                          e.preventDefault();
                          const href = item.link!.href;
                          if (!item.project) return scrollToTarget(href, 2);
                          // open the row first, then scroll once the list has re-laid out
                          openProject(item.project);
                          window.setTimeout(() => scrollToTarget(href, 2), 80);
                        }}
                      >
                        {item.link.label}
                      </a>
                    )}
                    {item.openLabel && (
                      <button type="button" onClick={open} className={item.link ? s.btnOutline : s.btnFilled}>
                        {item.openLabel}
                      </button>
                    )}
                  </div>
                </div>

                <div className={s.media}>
                  <span aria-hidden className={s.orbit} />
                  <button type="button" onClick={open} className={s.frame} aria-label={`Open larger: ${item.image.alt}`}>
                    <Image
                      src={item.image.src}
                      width={item.image.width}
                      height={item.image.height}
                      alt={item.image.alt}
                      sizes="(max-width: 860px) 90vw, 50vw"
                    />
                  </button>
                </div>
              </>
            )}
          </Lightbox>
        </div>
      ))}
    </section>
  );
}
