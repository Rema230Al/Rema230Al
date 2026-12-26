export type PlanetSlug = "earth" | "neptune" | "mars" | "saturn";

export const NAV_LINKS = [
  { label: "Home", id: "hero" },
  { label: "About", id: "about" },
  { label: "Skills", id: "skills" },
  { label: "Projects", id: "projects" },
  { label: "Contact", id: "contact" },
];

export const HERO = { name: ["Remas", "Alsulami"] };

export const MISSIONS = [
  { code: "51-G", title: "STS-51-G, 1985: the first Saudi in space" },
  { code: "AX-2", title: "Ax-2, 2023: the first Saudi woman in space" },
];

export type BadgeStep = {
  id: string; // also the scene image: /assets/badge/<id>.webp
  accent: string;
  logo: string;
  title: string[]; // printed large on the badge
  small: string[]; // printed under the title
  tab: string;
  heading: string;
  meta: string;
  text: string[];
};

export const ABOUT = {
  chapter: "Chapter-02",
  title: "About Me",
  steps: [
    {
      id: "name",
      accent: "#45c98f",
      logo: "/assets/badge/uj-logo.svg",
      title: ["REMAS", "ALSULAMI"],
      small: ["Software engineer"],
      tab: "Student",
      heading: "Full-stack developer",
      meta: "Software Engineering · University of Jeddah · 2023–2027",
      text: [
        "I'm Remas, a software engineering student at the University of Jeddah. I build web apps from both sides, frontend and backend.",
        "My projects include Medixa, a healthcare platform that checks drug interactions, and ReceiptVault, an app that scans receipts and saves their details.",
      ],
    },
    {
      id: "tuwaiq",
      accent: "#9c75ff",
      logo: "/assets/badge/tuwaiq-logo.webp",
      title: ["Co-Leader"],
      small: ["Tuwaiq Club", "Programming track"],
      tab: "Co-Leader",
      heading: "Programming Track Co-Leader",
      meta: "Tuwaiq Club · University of Jeddah · 2026–2027",
      text: [
        "I work with the track lead to build the track's plan and choose activities that match what members want to learn. I also look for ways to keep the members active.",
        "To hear from them, I built an interactive survey instead of a normal form, and all 29 members answered.",
      ],
    },
    {
      id: "bahr",
      accent: "#3992db",
      logo: "/assets/badge/bahr-logo.webp",
      title: ["Bahr"],
      small: ["Remote"],
      tab: "Bahr",
      heading: "Building at Bahr",
      meta: "Bahr · Remote",
      text: [
        "I build web and app projects, so I'm not limited to one type of work. I also redesigned the company's full website.",
        "It's flexible, so I get to try different things and learn while I build. One example is a benchmark I've been working on.",
      ],
    },
  ] satisfies BadgeStep[],
};

export const SKILLS = {
  chapter: "Chapter-03",
  title: "Skills",
  desc: "Technologies and tools I work with to bring ideas to life",
  groups: [
    { title: "Development", items: ["HTML & CSS", "JavaScript", "Python", "Java"] },
    {
      title: "Technologies",
      items: ["Tesseract.js", "Node.js", "Express.js", "WebXR", "WebSockets", "REST APIs", "SQL & MongoDB"],
    },
    { title: "Workflow & Tools", items: ["VS Code", "Figma", "Git & GitHub", "Postman", "Agile & Scrum"] },
  ],
};

type Link = { label: string; href: string };
type Media = { src: string; width: number; height: number; alt: string; caption?: string; link?: Link };

export type ProjectVideo = { src: string; poster: string; width: number; height: number; label: string };

export type ProjectItem = {
  id: string; // anchor, e.g. #medixa
  award?: Link; // badge linking to its certificate
  role?: string; // plain line at the top of the story (no link)
  category: string;
  title: string;
  tags: string[];
  stats?: string[]; // shown instead of tags when there's no tech stack
  desc: string[];
  github?: string;
  website?: string;
  image?: { src: string; width: number; height: number };
  globe?: [x: number, y: number, size: number];
  shots?: Media[]; // several screenshots, overlapped in one frame, each with its own link
  video?: ProjectVideo;
  planet: PlanetSlug;
};

export const PROJECTS = {
  chapter: "Chapter-04",
  title: "Projects",
  desc: "Some of the things I’ve built.",
  items: [
    {
      id: "bahr-ai",
      category: "Full Stack / Company Site",
      title: "Bahr AI",
      tags: ["Astro", "TypeScript", "JavaScript scroll motion", "CSS animations", "Arabic + English (RTL)", "Cloudflare", "Google Analytics"],
      desc: [
        "The company website for Bahr AI, a software and AI company in Jeddah. Visitors can explore its services, products and client work, and send a project request straight to the team.",
        "I led the redesign and worked across the full stack, from UX research and design to the finished pages and the contact form behind them, in Arabic and English.",
        "The site is designed to be easy to follow: client projects stack like cards as you scroll, and blue brush strokes carry you from one section to the next.",
      ],
      website: "https://bybahr.com",
      video: {
        src: "/assets/bahr-demo.mp4",
        poster: "/assets/bahr-poster.webp",
        width: 1280,
        height: 800,
        label: "Screen recording of the Bahr AI website: loading animation, homepage scroll, stacking AI integration cards and footer",
      },
      planet: "mars",
    },
    {
      id: "tuwaiq-survey",
      role: "Programming Track Co-Leader · 2026–2027",
      category: "Leadership / Tuwaiq Club, UJ",
      title: "Tuwaiq Survey",
      tags: [],
      stats: ["29/29 responded", "2 tracks"],
      desc: ["I work with the track lead to plan activities around what our members actually want to learn. To understand them better, I built an interactive survey instead of a standard form, and all 29 members responded. I later adapted it for the 3D Printing Track with its own theme."],
      shots: [
        {
          src: "/assets/survey-programming.webp",
          width: 1200,
          height: 641,
          alt: "Programming Track survey screenshot",
          caption: "Programming Track",
          link: { label: "Programming survey", href: "https://6c643436.tuwaiq-init.pages.dev/" },
        },
        {
          src: "/assets/survey-3d.webp",
          width: 1200,
          height: 637,
          alt: "3D Printing Track survey screenshot",
          caption: "3D Printing Track",
          link: { label: "3D Printing survey", href: "https://preview.tuwaiq-3d-track.pages.dev/" },
        },
      ],
      planet: "earth",
    },
    {
      id: "medixa",
      award: { label: "Best Project Award", href: "/assets/medixa-certificate.webp" },
      category: "Full Stack / Healthcare",
      title: "Medixa Platform",
      tags: ["HTML · CSS · JS", "Node.js", "Tesseract.js (OCR)", "MySQL", "NodeMailer", "Postman", "WebSockets"],
      desc: ["A full-stack healthcare web platform that helps users detect dangerous drug interactions instantly. Users can scan their medications using OCR instead of typing them manually, view a clear interaction table, and connect directly with a pharmacist through real-time chat powered by WebSockets. The platform also sends automated email notifications using NodeMailer."],
      github: "https://github.com/Rema230Al/Medixa",
      website: "https://medixa.onrender.com/",
      image: { src: "/assets/Project2.webp", width: 939, height: 652 },
      globe: [391, 70, 298],
      planet: "neptune",
    },
    {
      id: "receiptvault",
      category: "Full Stack",
      title: "ReceiptVault",
      tags: ["HTML · CSS · JS", "Node.js", "Express", "JWT auth", "Tesseract.js (OCR)", "MongoDB", "Postman"],
      desc: ["ReceiptVault — a full-stack web app that lets users scan receipts, automatically extract key details (store, date, total) using OCR, and manage them in a personal digital archive."],
      github: "https://github.com/Rema230Al/galleria-art",
      website: "https://receiptvault-7iwg.onrender.com/",
      image: { src: "/assets/mockP3.webp", width: 941, height: 673 },
      globe: [190, 108, 268],
      planet: "mars",
    },
    {
      id: "atelier",
      category: "WebXR / Augmented Reality",
      title: "Atelier",
      tags: ["HTML · CSS · JS", "Node.js", "Express", "MongoDB", "NodeMailer", "WebXR", "REST API", "Postman"],
      desc: ["A full-stack web platform connecting artists and buyers, enabling users to browse, purchase, and request custom artwork. Features include user authentication, a personal wishlist, and a commission system with server-side email handling using NodeMailer — along with a WebAR feature that lets buyers visualize artworks in their real space before purchasing"],
      github: "https://github.com/Rema230Al/Atelier",
      image: { src: "/assets/Atelier.webp", width: 1080, height: 695 },
      globe: [350, 152, 176],
      planet: "saturn",
    },
  ] satisfies ProjectItem[],
};

export const CONTACT = {
  chapter: "Chapter-05",
  title: "Let's build something",
  desc: "Have a project, opportunity, or idea? I'd love to hear about it",
  links: [
    {
      label: "Email",
      value: "remasnalsulami@gmail.com",
      sub: "Response within 24 hrs",
      href: "mailto:remasnalsulami@gmail.com",
    },
    {
      label: "LinkedIn",
      value: "linkedin.remas-alsulami",
      href: "https://www.linkedin.com/in/remas-alsulami-859569380/",
    },
    { label: "GitHub", value: "github.remas-alsulami", href: "https://github.com/Rema230Al" },
    { label: "X", value: "x.com/iire_s", href: "https://x.com/iire_s" },
    {
      label: "Resume",
      value: "Available as PDF",
      sub: "Download →",
      href: "/assets/Remas_Nafea_Alsulami_CV.pdf",
    },
  ],
};

export const FOOTER = "© 2026 Remas Nafea Alsulami";
