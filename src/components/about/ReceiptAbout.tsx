"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { RECEIPT } from "@/data/aboutSamples";
import s from "./ReceiptAbout.module.css";

export default function ReceiptAbout() {
  const root = useRef<HTMLElement>(null);
  const paper = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedNow()) return;
      const groups = gsap.utils.toArray<HTMLElement>("[data-group]");
      const fields = gsap.utils.toArray<HTMLElement>("[data-field]");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 },
      });
      tl.fromTo("[data-scan]", { top: "0%" }, { top: "100%", duration: 1, ease: "none" }, 0);
      groups.forEach((group, i) => {
        const read = (group.offsetTop + group.offsetHeight) / paper.current!.offsetHeight;
        tl.from(group, { outlineColor: "rgb(240 83 45 / 0)", duration: 0.02 }, read);
        tl.from(fields[i], { opacity: 0, x: -40, duration: 0.06, ease: "power2.out" }, read);
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" aria-label="About me" className={s.section}>
      <div className={s.stage}>
        <div ref={paper} className={s.paper}>
          <div className={s.receipt}>
            {RECEIPT.map(({ rows, field }) => (
              <div key={field} data-group className={s.group}>
                {rows.map(([left, right]) => (
                  <p key={left}>
                    <span>{left}</span>
                    <span>{right}</span>
                  </p>
                ))}
              </div>
            ))}
          </div>
          <span data-scan aria-hidden className={s.scan} />
        </div>
        <div>
          <h2 className={`display ${s.title}`}>About me</h2>
          <dl className={s.fields}>
            {RECEIPT.map(({ field, value }) => (
              <div key={field} data-field>
                <dt>{field}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
