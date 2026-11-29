import type { AboutIconName } from "@/data/content";

const PATHS: Record<AboutIconName, React.ReactNode> = {
  cap: (
    <>
      <path d="M2 9l10-5 10 5-10 5z" />
      <path d="M6 11v5c3 2.5 9 2.5 12 0v-5" />
      <path d="M22 9v5" />
    </>
  ),
  team: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6" />
      <circle cx="17" cy="9" r="2.5" />
      <path d="M16 14.2c2.8.3 5 2.5 5 5.8" />
    </>
  ),
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
};

export default function AboutIcon({ name, className }: { name: AboutIconName; className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={className}>
      {PATHS[name]}
    </svg>
  );
}
