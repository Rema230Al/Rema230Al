import type { ReactNode } from "react";
import { CUT_STAR } from "@/lib/star";

const CORAL = "#ff9f7a";

const SIGNS: { name: string; art: ReactNode }[] = [
  {
    name: "Star",
    art: <path d={CUT_STAR} transform="translate(24 24) scale(.44)" />,
  },
  {
    name: "Saturn",
    art: (
      <g transform="rotate(-18 24 24)">
        <circle cx="24" cy="24" r="11.5" />
        <path d="M13.5 20.5C6 22 2.5 24.5 3.5 26.5C5 30 18 31 29 28.5C40 26.5 46 22.5 44.5 20C43.5 18.3 39.5 18 34.5 18.5" fill="none" stroke="#17171b" strokeWidth="7" />
        <path d="M13.5 20.5C6 22 2.5 24.5 3.5 26.5C5 30 18 31 29 28.5C40 26.5 46 22.5 44.5 20C43.5 18.3 39.5 18 34.5 18.5" fill="none" stroke={CORAL} strokeWidth="2.6" strokeLinecap="round" />
      </g>
    ),
  },
  {
    name: "Crescent",
    art: <path d="M31 5A20 20 0 1 0 43 32A16.5 16.5 0 0 1 31 5Z" />,
  },
  {
    name: "Constellation",
    art: (
      <>
        <path d="M6 14L18 21L29 15L42 25L36 40L22 35L18 21" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <circle cx="6" cy="14" r="3" />
        <circle cx="18" cy="21" r="4.6" />
        <circle cx="29" cy="15" r="2.6" />
        <circle cx="42" cy="25" r="3.6" fill={CORAL} />
        <circle cx="36" cy="40" r="2.6" />
        <circle cx="22" cy="35" r="3.2" />
      </>
    ),
  },
  {
    name: "Comet",
    art: (
      <>
        <path d="M44 4L21 36L12 27Z" />
        <circle cx="15" cy="33" r="9" fill={CORAL} />
      </>
    ),
  },
  {
    name: "Orbit",
    art: (
      <>
        <circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" strokeWidth="2.6" />
        <circle cx="24" cy="24" r="7.5" />
        <circle cx="36.7" cy="11.3" r="5" fill={CORAL} />
      </>
    ),
  },
  {
    name: "Eclipse",
    art: (
      <>
        <circle cx="24" cy="24" r="19" />
        <circle cx="27.5" cy="21.5" r="14.5" fill="#17171b" />
        <circle cx="38" cy="10.5" r="3.4" fill={CORAL} />
      </>
    ),
  },
];

export default function SkySigns({ className }: { className: string }) {
  return SIGNS.map(({ name, art }) => (
    <span key={name} data-face className={className}>
      <svg viewBox="0 0 48 48" width="42" height="42" fill="currentColor">
        {art}
      </svg>
    </span>
  ));
}
