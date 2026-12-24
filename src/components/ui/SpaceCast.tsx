import type { ReactNode } from "react";
import s from "./SpaceCast.module.css";

function Look({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx="-8.5" cy="3.5" r="2.6" fill="#ff9f7a" />
      <circle cx="8.5" cy="3.5" r="2.6" fill="#ff9f7a" />
      <g className={s.eyes} fill="#17171b">
        <ellipse cx="-4.6" cy="-1" rx="1.7" ry="2.3" />
        <ellipse cx="4.6" cy="-1" rx="1.7" ry="2.3" />
      </g>
      <path d="M-2.6 3.2Q0 6.2 2.6 3.2" fill="none" stroke="#17171b" strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

const CAST: { name: string; art: ReactNode }[] = [
  {
    name: "Rocket",
    art: (
      <>
        <g transform="rotate(14 32 32)">
          <path d="M25 43Q23 54 32 62Q41 54 39 43Z" fill="#ffd166" />
          <path d="M28.5 43Q28 50 32 54Q36 50 35.5 43Z" fill="#ff9f7a" />
          <path d="M20 28L9 45L20 43ZM44 28L55 45L44 43Z" fill="#ff9f7a" />
          <path d="M32 2C43 11 46 25 45 44H19C18 25 21 11 32 2Z" fill="#f5f5f0" />
          <path d="M32 2C37 6 40.5 11 42.5 17H21.5C23.5 11 27 6 32 2Z" fill="#ff9f7a" />
          <Look x={32} y={29} />
        </g>
      </>
    ),
  },
  {
    name: "Astronaut",
    art: (
      <>
        <path d="M13 64Q13 46 32 46Q51 46 51 64Z" fill="#f5f5f0" />
        <rect x="26" y="54" width="5" height="5" rx="1.5" fill="#ff9f7a" />
        <rect x="33.5" y="54" width="5" height="5" rx="1.5" fill="#45eb99" />
        <rect x="5" y="20" width="9" height="16" rx="4" fill="#ff9f7a" />
        <rect x="50" y="20" width="9" height="16" rx="4" fill="#ff9f7a" />
        <circle cx="32" cy="27" r="23" fill="#f5f5f0" />
        <rect x="14" y="13" width="36" height="28" rx="13.5" fill="#b9e6ec" />
        <Look x={32} y={27} />
      </>
    ),
  },
  {
    name: "Ufo",
    art: (
      <>
        <path d="M21 48L17 57M43 48L47 57" stroke="#f5f5f0" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M32 14V5" stroke="#f5f5f0" strokeWidth="2" />
        <circle cx="32" cy="4.5" r="3" fill="#ff9f7a" />
        <path d="M15 36C15 21 22 13 32 13C42 13 49 21 49 36Z" fill="#45eb99" />
        <Look x={32} y={26} />
        <ellipse cx="32" cy="41" rx="30" ry="9.5" fill="#8f7be0" />
        <circle cx="12" cy="40.5" r="2.4" fill="#ffd166" />
        <circle cx="25" cy="43.5" r="2.4" fill="#ffd166" />
        <circle cx="39" cy="43.5" r="2.4" fill="#ffd166" />
        <circle cx="52" cy="40.5" r="2.4" fill="#ffd166" />
      </>
    ),
  },
  {
    name: "Star",
    art: (
      <>
        <g transform="translate(32 33) scale(.62)">
          <path d="M4-49C8-30 13-20 19-16C27-12 38-13 49-12C40-3 27 4 24 12C22 20 28 33 31 45C18 40 9 29 1 28C-8 28-19 39-32 43C-28 30-20 19-22 10C-25 2-39-5-48-15C-35-15-24-13-17-18C-10-23-3-36 4-49Z" fill="#ffd166" />
        </g>
        <Look x={32} y={33} scale={0.92} />
      </>
    ),
  },
  {
    name: "Comet",
    art: (
      <>
        <path d="M27 27L62 2L51 18L62 17L48 28L60 31L38 46Z" fill="#ff9f7a" />
        <path d="M34 30L52 14M39 35L52 26" stroke="#ffd166" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="41" r="19" fill="#2aa3b3" />
        <Look x={24} y={41} />
      </>
    ),
  },
  {
    name: "Satellite",
    art: (
      <>
        <g transform="rotate(-16 32 32)">
          <path d="M14 32H50" stroke="#f5f5f0" strokeWidth="3" />
          <path d="M0 22H14V42H0ZM50 22H64V42H50Z" fill="#2aa3b3" />
          <path d="M7 22V42M0 32H14M57 22V42M50 32H64" stroke="#17171b" strokeWidth="1.5" />
          <path d="M32 18V10" stroke="#f5f5f0" strokeWidth="2.4" />
          <path d="M22 4Q32 17 42 4Z" fill="#ffd166" />
          <rect x="17" y="17" width="30" height="30" rx="7" fill="#f5f5f0" />
          <Look x={32} y={31} />
        </g>
      </>
    ),
  },
  {
    name: "Moon",
    art: (
      <>
        <circle cx="32" cy="32" r="27" fill="#d9d6cb" />
        <circle cx="17" cy="20" r="5" fill="#bdb9ab" />
        <circle cx="44" cy="15" r="3.6" fill="#bdb9ab" />
        <circle cx="46" cy="48" r="5.5" fill="#bdb9ab" />
        <circle cx="23" cy="50" r="3" fill="#bdb9ab" />
        <g transform="translate(32 32)">
          <circle cx="-11" cy="4.5" r="3" fill="#ff9f7a" />
          <circle cx="11" cy="4.5" r="3" fill="#ff9f7a" />
          <path d="M-9 -1Q-6 2 -3 -1M3 -1Q6 2 9 -1M-3 5Q0 8.5 3 5" fill="none" stroke="#17171b" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      </>
    ),
  },
];

export default function SpaceCast({ className }: { className: string }) {
  return CAST.map(({ name, art }) => (
    <span key={name} data-face className={className}>
      <svg viewBox="0 0 64 64" className={s.character}>
        {art}
      </svg>
    </span>
  ));
}
