"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ScrollTrigger } from "@/lib/gsap";
import About from "@/components/sections/About";
import BadgeAbout from "./BadgeAbout";
import ReceiptAbout from "./ReceiptAbout";
import SentenceAbout from "./SentenceAbout";
import DeskAbout from "./DeskAbout";
import s from "./AboutSamples.module.css";

const SAMPLES = [
  { title: "Current", Sample: About },
  { title: "Badge", Sample: BadgeAbout },
  { title: "Receipt", Sample: ReceiptAbout },
  { title: "Sentence", Sample: SentenceAbout },
  { title: "Desk", Sample: DeskAbout },
];

export default function AboutSamples() {
  const [index, setIndex] = useState<number | null>(null);

  useEffect(() => {
    const wanted = Number(new URLSearchParams(location.search).get("about") ?? 1);
    setIndex(SAMPLES[wanted] ? wanted : 1);
  }, []);

  useEffect(() => ScrollTrigger.refresh(), [index]);

  const pick = (next: number) => {
    const url = new URL(location.href);
    url.searchParams.set("about", String(next));
    history.replaceState(history.state, "", url);
    setIndex(next);
    requestAnimationFrame(() => document.getElementById("about")?.scrollIntoView());
  };

  if (index === null) return null;
  const { Sample } = SAMPLES[index];

  return (
    <>
      <Sample />
      {createPortal(
        <div className={s.picker} role="group" aria-label="About samples">
          {SAMPLES.map(({ title }, i) => (
            <button key={title} type="button" aria-pressed={index === i} onClick={() => pick(i)}>
              {title}
            </button>
          ))}
        </div>,
        document.body,
      )}
    </>
  );
}
