"use client";

import { useState } from "react";
import Image from "next/image";
import { ScrollTrigger } from "@/lib/gsap";
import { ABOUT } from "@/data/content";
import s from "./About.module.css";

const layouts = ["Editorial", "Poster", "Index"] as const;

export default function About() {
  const [layout, setLayout] = useState<typeof layouts[number]>("Editorial");
  return (
    <section id="about" aria-labelledby="about-title" className={s.about} data-layout={layout}>
      <header className={s.bar}>
        <span>02 / About me</span>
        <div role="group" aria-label="Preview About layout">
          {layouts.map(option => (
            <button key={option} type="button" aria-pressed={layout === option}
              onClick={() => {
                setLayout(option);
                requestAnimationFrame(() => ScrollTrigger.refresh());
              }}>{option}</button>
          ))}
        </div>
      </header>
      <div className={s.composition}>
        <div className={s.intro}>
          <h2 id="about-title">Hi, I’m <em>Remas.</em></h2>
          <p>I study software engineering at the University of Jeddah. I build full-stack web apps, and I’m especially curious about how the backend connects everything.</p>
          <p>I’ve worked with optical character recognition, real-time communication and databases.</p>
        </div>
        <div className={s.portrait} data-portrait="">
          <Image src="/mascot/about.webp" width={305} height={595} alt="" />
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
