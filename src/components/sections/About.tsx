"use client";

import { useEffect, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { ABOUT } from "@/data/content";
import s from "./About.module.css";

const layouts = ["Editorial", "Poster", "Index"] as const;

export default function About() {
  const [layout, setLayout] = useState<typeof layouts[number]>("Poster");
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    setPreview(new URLSearchParams(window.location.search).get("motion") === "1");
  }, []);
  return (
    <section id="about" aria-labelledby="about-title" className={s.about} data-layout={layout}>
      <header className={s.bar}>
        <span>02 / About me</span>
        {preview && <div role="group" aria-label="Preview About layout">
          {layouts.map(option => (
            <button key={option} type="button" aria-pressed={layout === option}
              onClick={() => {
                setLayout(option);
                requestAnimationFrame(() => ScrollTrigger.refresh());
              }}>{option}</button>
          ))}
        </div>}
      </header>
      <div className={s.composition}>
        <div className={s.intro}>
          <h2 id="about-title">Hi, I’m <em>Remas.</em></h2>
          <p>I study software engineering at the University of Jeddah. I build full-stack web apps, and I’m especially curious about how the backend connects everything.</p>
          <p>I’ve worked with optical character recognition, real-time communication and databases.</p>
        </div>
        <div className={s.portrait} data-portrait="">
          <svg viewBox="0 0 305 595" aria-hidden="true">
            <image href="/mascot/about.webp" width="305" height="595" />
            {/* Tint the jacket while preserving the original ink and white cuffs. */}
            <path className={s.blazer} d="M12 176 Q8 147 53 145 L100 141 112 135 146 138 154 126 178 225 154 313 Q132 306 113 288 L155 226 125 182 100 173 91 185 80 197 Q51 182 29 185 Q16 185 12 176 Z
              M181 126 L199 137 232 138 288 210 Q294 217 270 273 L240 248 253 220 230 194 224 225 246 241 237 254 214 231 Z" />
          </svg>
        </div>
        <div className={s.facts}>
          {ABOUT.pages.map(page => (
            <article key={page.tab}>
              <small>{page.tab}</small>
              <h3>{page.title}</h3>
              <p>{page.subtitle}</p>
              {page.icon === "team" && <p>{page.items[1]}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
