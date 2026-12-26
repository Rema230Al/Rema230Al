import type { CSSProperties } from "react";
import s from "./StarMarks.module.css";

const MAGNITUDES = [4.6, 3.8, 3, 2.3, 1.6, 1];

function Magnitudes({ className }: { className?: string }) {
  return (
    <svg data-mark viewBox="0 0 127 12" aria-hidden className={className}>
      {MAGNITUDES.map((r, i) => (
        <circle key={r} cx={5 + i * 23.5} cy="6" r={r} />
      ))}
    </svg>
  );
}

function VariableStar() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden>
      <circle cx="6" cy="6" r="2.4" />
      <circle cx="6" cy="6" r="5.2" className={s.line} />
    </svg>
  );
}

export default function StarMarks({ style }: { style: CSSProperties }) {
  return (
    <div className={s.marks} style={style}>
      <Magnitudes />
      <span data-mark className={s.symbols}>
        <VariableStar />
        <svg viewBox="0 0 20 12" aria-hidden>
          <circle cx="10" cy="6" r="3.6" />
          <path d="M0 6H20" className={s.line} />
        </svg>
        <VariableStar />
      </span>
      <Magnitudes className={s.reverse} />
    </div>
  );
}
