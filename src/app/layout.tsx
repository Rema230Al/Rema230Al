import type { Metadata, Viewport } from "next";
import { Inter_Tight, JetBrains_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import SmoothScroll from "@/components/ui/SmoothScroll";
import Nav from "@/components/ui/Nav";
import Cursor from "@/components/ui/Cursor";
import Grain from "@/components/ui/Grain";
import Starfield from "@/components/ui/Starfield";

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
  variable: "--font-inter-tight",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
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
    <html lang="en" className={`${display.variable} ${mono.variable} ${anybody.variable}`}>
      <head>
        <noscript>
          <style>{`.site-nav,.hero [data-intro],.hero-drawing{visibility:visible!important}.hero-page{clip-path:inset(var(--frame) round 22px)!important}`}</style>
        </noscript>
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-ink focus:px-4 focus:py-2 focus:text-void"
        >
          Skip to content
        </a>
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
