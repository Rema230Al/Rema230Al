import type { Metadata, Viewport } from "next";
import { Inter_Tight, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import SmoothScroll from "@/components/ui/SmoothScroll";
import Nav from "@/components/ui/Nav";
import Cursor from "@/components/ui/Cursor";
import Grain from "@/components/ui/Grain";
import Starfield from "@/components/ui/Starfield";
import Landing from "@/components/ui/Landing";

// variable width and weight; used by the landing name, the hero and the footer monogram
const anybody = localFont({
  src: "./fonts/anybody-latin-wdth-normal.woff2",
  weight: "100 900",
  variable: "--font-anybody",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "50% 150%" }],
});

const display = Inter_Tight({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-inter-tight",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains",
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
    <html lang="en" className={`${display.variable} ${mono.variable} ${anybody.variable} intro-lock`}>
      <head>
        {/* without JavaScript there is no intro to wait for */}
        <noscript>
          <style>{`.landing{display:none}html.intro-lock,html.intro-lock body{overflow:auto}.hero-c1{opacity:1;visibility:visible}`}</style>
        </noscript>
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-ink focus:px-4 focus:py-2 focus:text-void"
        >
          Skip to content
        </a>
        {/* outline filters for big outlined type (Projects' names, see .outline-text in globals.css) */}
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
        <Landing />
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
