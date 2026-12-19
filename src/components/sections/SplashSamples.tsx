import Image from "next/image";
import { BRAND } from "@/data/content";
import { Walker } from "./Character";
import s from "./SplashSamples.module.css";

const labels = ["RA", "Code", "Pencil", "Walk"];
export const walkColors = ["Cream", "Lime", "Coral", "Ink"];

export default function SplashSamples({ choice, run, replay, finish }: {
  run: number;
  choice: number;
  replay: (choice: number) => void;
  finish: () => void;
}) {
  const colors = choice > labels.length;
  const options = colors ? walkColors : labels;
  const offset = colors ? labels.length + 1 : 1;
  return (
    <>
      <div className={s.controls} role="group" aria-label="Replay splash screen">
        {options.map((label, index) => (
          <button key={label} type="button" aria-pressed={choice === index + offset}
            onClick={() => replay(index + offset)}>{index + 1} {label}</button>
        ))}
      </div>
      <div key={run} className={s.screen} aria-hidden="true" data-choice={choice}
        data-color={colors ? walkColors[choice - offset] : undefined}
        onAnimationStart={event => { if (event.target === event.currentTarget) finish(); }}>
        {choice === 1 && <>
          <strong className={s.initials}>RA</strong>
          <Image loading="eager" className={s.peek} src="/mascot/hero.webp" width={595} height={498} alt="" />
        </>}
        {choice === 2 && <>
          <div className={s.code}>
            <b>&lt;</b>
            <Image loading="eager" src="/mascot/skills.webp" width={500} height={600} alt="" />
            <b>/&gt;</b>
          </div>
          <strong className={s.caption}>{BRAND.first} {BRAND.last}</strong>
        </>}
        {choice === 3 && <div className={s.signature}>
          <strong>{BRAND.first}<br />{BRAND.last}
            <svg viewBox="0 0 500 70">
              <path d="M8 40 C160 5 330 0 282 46 S166 39 303 32 Q425 20 490 35" pathLength="1" />
            </svg>
          </strong>
          <Image loading="eager" src="/mascot/about.webp" width={305} height={595} alt="" />
        </div>}
        {choice >= 4 && <>
          <strong className={s.word}>{BRAND.first}</strong>
          <div className={s.walk}><Walker prefix="splash" /></div>
        </>}
      </div>
    </>
  );
}
