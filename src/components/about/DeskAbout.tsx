"use client";

import Image from "next/image";
import { useRef } from "react";
import { Draggable } from "gsap/Draggable";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { PAPERS, PERSON, SHORT_BIO } from "@/data/aboutSamples";
import s from "./DeskAbout.module.css";

gsap.registerPlugin(Draggable);

export default function DeskAbout() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const papers = gsap.utils.toArray<HTMLElement>("[data-paper]");
      if (!prefersReducedNow()) {
        gsap.from(papers, {
          y: "-60vh",
          rotation: (i: number) => (i % 2 ? 25 : -25),
          opacity: 0,
          stagger: 0.12,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 40%" },
        });
      }
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px)", () => {
        const drags = Draggable.create(papers, { bounds: root.current, cursor: "grab", activeCursor: "grabbing" });
        return () => drags.forEach((drag) => drag.kill());
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" aria-label="About me" className={s.section}>
      <h2 className={`display ${s.title}`}>About me</h2>
      {PAPERS.map(({ id, src, width, height, caption }) => (
        <figure key={id} data-paper className={`${s.photo} ${s[id]}`}>
          <Image src={src} alt="" width={width} height={height} draggable={false} />
          <figcaption>{caption}</figcaption>
        </figure>
      ))}
      <div data-paper className={s.letter}>
        <p className={s.name}>{PERSON.name}</p>
        <p>{SHORT_BIO}</p>
        <p>
          {PERSON.start} to {PERSON.end}
        </p>
      </div>
    </section>
  );
}
