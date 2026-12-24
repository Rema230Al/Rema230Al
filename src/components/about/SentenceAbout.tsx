"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { RECOGNITION, SENTENCE } from "@/data/aboutSamples";
import s from "./SentenceAbout.module.css";

export default function SentenceAbout() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedNow()) return;
      gsap.from("[data-part]", {
        opacity: 0.18,
        stagger: 0.1,
        duration: 0.3,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top 55%", end: "center 55%", scrub: 0.5 },
      });
      gsap.from("[data-pic]", {
        width: 0,
        stagger: 0.5,
        ease: "power2.out",
        scrollTrigger: { trigger: root.current, start: "top 45%", end: "center 60%", scrub: 0.5 },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" aria-label="About me" className={s.section}>
      <h2 className={s.title}>About me</h2>
      <p className={s.sentence}>
        {SENTENCE.map((part) =>
          typeof part === "string" ? (
            part.split(" ").map((word, i) => (
              <span key={`${part}-${i}`} data-part>
                {word}{" "}
              </span>
            ))
          ) : (
            <span key={part.src}>
              <span data-pic className={s.pic}>
                <Image src={part.src} alt={part.alt} fill sizes="30vw" style={{ objectPosition: part.position }} />
              </span>{" "}
            </span>
          ),
        )}
      </p>
      <ul className={s.list}>
        {RECOGNITION.map(({ title, detail, date }) => (
          <li key={title}>
            <span>{title}</span>
            <span>{detail}</span>
            <span>{date}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
