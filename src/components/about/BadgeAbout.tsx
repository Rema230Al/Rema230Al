"use client";

import { useRef, useState, type PointerEvent } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedNow } from "@/lib/hooks";
import { PERSON, RECOGNITION, SHORT_BIO } from "@/data/aboutSamples";
import s from "./BadgeAbout.module.css";

const MAX_ANGLE = 32;
const DRAG_THRESHOLD = 3;

export default function BadgeAbout() {
  const root = useRef<HTMLElement>(null);
  const hang = useRef<HTMLDivElement>(null);
  const grab = useRef<number | null>(null);
  const dragged = useRef(false);
  const [flipped, setFlipped] = useState(false);

  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedNow()) return;
      gsap.from(hang.current, {
        rotation: 18,
        duration: 4.5,
        ease: "elastic.out(1, 0.18)",
        scrollTrigger: { trigger: root.current, start: "top 45%" },
      });
    },
    { scope: root },
  );

  const pointerAngle = (e: PointerEvent) => {
    const box = root.current!.getBoundingClientRect();
    return (Math.atan2(box.left + box.width / 2 - e.clientX, e.clientY - box.top) * 180) / Math.PI;
  };

  const onDown = (e: PointerEvent) => {
    grab.current = pointerAngle(e);
    dragged.current = false;
  };

  const onMove = contextSafe((e: PointerEvent) => {
    if (grab.current === null || prefersReducedNow()) return;
    const angle = pointerAngle(e) - grab.current;
    if (Math.abs(angle) > DRAG_THRESHOLD && !dragged.current) {
      dragged.current = true;
      hang.current!.setPointerCapture(e.pointerId);
    }
    if (dragged.current) {
      gsap.to(hang.current, { rotation: gsap.utils.clamp(-MAX_ANGLE, MAX_ANGLE, angle), duration: 0.25, overwrite: true });
    }
  });

  const onUp = contextSafe(() => {
    if (dragged.current) gsap.to(hang.current, { rotation: 0, duration: 3.5, ease: "elastic.out(1, 0.2)", overwrite: true });
    grab.current = null;
  });

  return (
    <section ref={root} id="about" aria-label="About me" className={s.section}>
      <h2 className={`display ${s.title}`}>
        <span>About</span> <span>me</span>
      </h2>

      <div
        ref={hang}
        className={s.hang}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <svg className={s.strap} viewBox="0 0 320 400" aria-hidden>
          <path d="M206 0h40L176 372h-32z" className={s.strapBack} />
          <path d="M74 0h40l62 372h-32z" className={s.strapFront} />
          <path id="strap-line" d="M91 40 156 366" fill="none" />
          <text className={s.strapText}>
            <textPath href="#strap-line" startOffset="46%">
              {PERSON.degree}
            </textPath>
          </text>
          <path d="M142 366h36v12h-36zM160 378v12" className={s.clip} />
        </svg>
        <button
          type="button"
          className={s.badge}
          aria-pressed={flipped}
          aria-label="Turn the badge over"
          onClick={() => !dragged.current && setFlipped(!flipped)}
        >
          <span className={`${s.card} ${flipped ? s.flipped : ""}`}>
            <span className={s.face}>
              <span className={s.arabic} lang="ar" dir="rtl">
                {PERSON.arabicName.map((word) => (
                  <span key={word}>{word}</span>
                ))}
              </span>
              <span className={s.name}>{PERSON.name}</span>
              <span className={s.role}>{PERSON.role}</span>
              <span className={s.year}>{PERSON.end}</span>
            </span>
            <span className={`${s.face} ${s.back}`}>
              {RECOGNITION.map(({ title, detail, date }) => (
                <span key={title} className={s.item}>
                  <strong>{title}</strong>
                  <span>{detail}</span>
                  <span>{date}</span>
                </span>
              ))}
            </span>
          </span>
        </button>
      </div>

      <p className={s.bio}>{SHORT_BIO}</p>
      <dl className={s.study}>
        <div>
          <dt>Started</dt>
          <dd>{PERSON.start}</dd>
        </div>
        <div>
          <dt>Graduating</dt>
          <dd>{PERSON.end}</dd>
        </div>
      </dl>
    </section>
  );
}
