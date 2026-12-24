import type { Metadata, Viewport } from "next";
import { Anybody, Inter_Tight, JetBrains_Mono, Schibsted_Grotesk, Spicy_Rice } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/ui/SmoothScroll";
import Nav from "@/components/ui/Nav";
import Cursor from "@/components/ui/Cursor";
import Grain from "@/components/ui/Grain";
import Starfield from "@/components/ui/Starfield";

// runs before paint: skip the intro if it was already seen this session (add ?intro to the URL to force it)
const INTRO_SCRIPT = `try{var d=document.documentElement;if(sessionStorage.getItem("intro-seen")&&location.search.indexOf("intro")<0){d.classList.add("intro-seen");d.classList.remove("intro-lock")}}catch(e){}`;

const display = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "800"],
  style: ["normal", "italic"],
  variable: "--font-inter-tight",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

const anybody = Anybody({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-anybody",
  display: "swap",
});

const spicyRice = Spicy_Rice({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-spicy",
  display: "swap",
});

const schibsted = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--font-schibsted",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Remas Nafea Alsulami — Software Engineer",
};

export const viewport: Viewport = {
  themeColor: "#020204",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable} ${anybody.variable} ${spicyRice.variable} ${schibsted.variable} intro-lock`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
        <noscript>
          <style>{`html.intro-lock,html.intro-lock body{overflow:auto}html.intro-lock :is([data-stage],header){visibility:visible;opacity:1}`}</style>
        </noscript>
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-ink focus:px-4 focus:py-2 focus:text-void"
        >
          Skip to content
        </a>
        {/* outline filters for big outlined type (see .outline-text in globals.css) */}
        <svg aria-hidden width="0" height="0" className="absolute">
          <filter id="outline" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
            <feMorphology in="SourceAlpha" operator="dilate" radius="1" result="grown" />
            <feComposite in="grown" in2="SourceAlpha" operator="out" result="ring" />
            <feFlood floodColor="#f5f5f0" floodOpacity="0.85" />
            <feComposite in2="ring" operator="in" />
          </filter>
          <filter id="outline-dim" x="-2%" y="-2%" width="104%" height="104%" colorInterpolationFilters="sRGB">
            <feMorphology in="SourceAlpha" operator="dilate" radius="1" result="grown" />
            <feComposite in="grown" in2="SourceAlpha" operator="out" result="ring" />
            <feFlood floodColor="#f5f5f0" floodOpacity="0.55" />
            <feComposite in2="ring" operator="in" />
          </filter>
        </svg>
        <Starfield />
        <SmoothScroll />
        <Nav />
        <main id="main" className="relative z-10">
          {children}
        </main>
        <Cursor />
        <Grain />
      </body>
    </html>
  );
}
