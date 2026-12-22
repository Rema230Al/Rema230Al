export const BRAND = { first: "Remas", last: "Alsulami" };

export const HERO = {
  title: ["I build", "the whole", "stack"],
  stickers: [`${BRAND.first} ${BRAND.last}`, "Full-stack developer"],
  lead: "A software engineering student at the University of Jeddah and a full-stack developer.",
};

export type AboutIconName = "cap" | "team";
export type AboutPage = {
  file: string;
  tab: string;
  tone: "lime" | "blue";
  icon: AboutIconName;
  title: string;
  subtitle: string;
  items: string[];
};

export const ABOUT = {
  chapter: "Chapter-02",
  title: "About Me",
  desc: "I'm a Software Engineering student at the University of Jeddah, graduating in 2027. I enjoy building web applications from the ground up, working across both frontend and backend.Through projects involving OCR, real-time communication, and database-driven systems, I've gained hands-on experience turning ideas into working applications. I'm especially interested in backend development and understanding how different parts of a system come together",
  pages: [
    {
      file: "education.txt",
      tab: "Education",
      tone: "lime",
      icon: "cap",
      title: "University of Jeddah",
      subtitle: "BSc Software Engineering, 2023 – 2027",
      items: ["Started Software Engineering in 2023", "Expected graduation: Class of 2027"],
    },
    {
      file: "leadership.txt",
      tab: "Leadership",
      tone: "blue",
      icon: "team",
      title: "Tuwaiq Club, UJ",
      subtitle: "Programming Track Co-Leader, 2026 – 2027",
      items: ["Co-leading the club's programming track", "Ran an interactive member survey: 29 of 29 responded"],
    },
  ] satisfies AboutPage[],
};

export type SkillGroupId = "development" | "technologies" | "workflow";

export const SKILLS = {
  chapter: "Chapter-03",
  title: "Skills",
  desc: "Technologies and tools I work with to bring ideas to life",
  groups: [
    { id: "development", title: "Development", items: ["HTML & CSS", "JavaScript", "TypeScript", "Python", "Java"] },
    {
      id: "technologies",
      title: "Technologies",
      items: ["Tesseract.js", "React", "Node.js", "Express.js", "WebXR", "WebSockets", "REST APIs", "SQL & MongoDB"],
    },
    { id: "workflow", title: "Workflow & Tools", items: ["VS Code", "Figma", "Git & GitHub", "Postman", "Agile & Scrum"] },
  ] satisfies { id: SkillGroupId; title: string; items: string[] }[],
};

type Link = { label: string; href: string };
type Media = { src: string; width: number; height: number; alt: string; caption?: string; link?: Link };

export type ProjectVideo = { src: string; poster: string; width: number; height: number; label: string };

export type ProjectItem = {
  id: string; // anchor, e.g. #medixa
  award?: string;
  role?: string; // plain line at the top of the story (no link)
  category: string;
  title: string;
  tags: string[];
  stats?: string[]; // shown instead of tags when there's no tech stack
  desc: string;
  github?: string;
  website?: string;
  image?: { src: string; width: number; height: number };
  video?: ProjectVideo;
  shots?: Media[]; // several screenshots, overlapped in one frame, each with its own link
};

export const PROJECTS = {
  chapter: "Chapter-04",
  title: "Projects",
  desc: "Some of the things I’ve built.",
  items: [
    {
      id: "bahr-ai",
      category: "Website Redesign / Company Site",
      title: "Bahr AI",
      tags: ["Astro", "TypeScript", "JavaScript scroll motion", "CSS animations", "Arabic + English (RTL)", "Cloudflare", "Google Analytics"],
      desc: "I redesigned the full company website for Bahr AI, a software and AI company in Jeddah, and built it with Astro and TypeScript. My work covered the interface design, the responsive layouts, the scroll animations and page transitions, and the Arabic (RTL) and English versions across the homepage, services, products and client work pages.",
      website: "https://bybahr.com",
      video: {
        src: "/assets/bahr-demo.mp4",
        poster: "/assets/bahr-poster.webp",
        width: 1280,
        height: 800,
        label: "Screen recording of the Bahr AI website: loading animation, homepage scroll, stacking AI integration cards and footer",
      },
    },
    {
      id: "tuwaiq-survey",
      role: "Programming Track Co-Leader · 2026–2027",
      category: "Leadership / Tuwaiq Club, UJ",
      title: "Tuwaiq Survey",
      tags: [],
      stats: ["29/29 responded", "2 tracks"],
      desc: "I work with the track lead to plan activities around what our members actually want to learn. To understand them better, I built an interactive survey instead of a standard form, and all 29 members responded. I later adapted it for the 3D Printing Track with its own theme.",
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
    },
    {
      id: "medixa",
      award: "Best Project Award",
      category: "Full Stack / Healthcare",
      title: "Medixa Platform",
      tags: ["HTML · CSS · JS", "Node.js", "Tesseract.js (OCR)", "MySQL", "NodeMailer", "Postman", "WebSockets"],
      desc: "A full-stack healthcare web platform that helps users detect dangerous drug interactions instantly. Users can scan their medications using OCR instead of typing them manually, view a clear interaction table, and connect directly with a pharmacist through real-time chat powered by WebSockets. The platform also sends automated email notifications using NodeMailer.",
      github: "https://github.com/Rema230Al/Medixa",
      website: "https://medixa.onrender.com/",
      image: { src: "/assets/Project2.webp", width: 939, height: 652 },
    },
    {
      id: "receiptvault",
      category: "Full Stack",
      title: "ReceiptVault",
      tags: ["HTML · CSS · JS", "Node.js", "Express", "JWT auth", "Tesseract.js (OCR)", "MongoDB", "Postman"],
      desc: "ReceiptVault — a full-stack web app that lets users scan receipts, automatically extract key details (store, date, total) using OCR, and manage them in a personal digital archive.",
      github: "https://github.com/Rema230Al/galleria-art",
      website: "https://receiptvault-7iwg.onrender.com/",
      image: { src: "/assets/mockP3.webp", width: 941, height: 673 },
    },
    {
      id: "atelier",
      category: "WebXR / Augmented Reality",
      title: "Atelier",
      tags: ["HTML · CSS · JS", "Node.js", "Express", "MongoDB", "NodeMailer", "WebXR", "REST API", "Postman"],
      desc: "A full-stack web platform connecting artists and buyers, enabling users to browse, purchase, and request custom artwork. Features include user authentication, a personal wishlist, and a commission system with server-side email handling using NodeMailer — along with a WebAR feature that lets buyers visualize artworks in their real space before purchasing",
      github: "https://github.com/Rema230Al/Atelier",
      image: { src: "/assets/Atelier.webp", width: 1080, height: 695 },
    },
  ] satisfies ProjectItem[],
};

export const CONTACT = {
  chapter: "Chapter-06",
  title: "Let's build something",
  desc: "Have a project, opportunity, or idea? I'd love to hear about it",
  links: [
    {
      label: "Email",
      value: "remasalsulami962@gmail.com",
      sub: "Response within 24 hrs",
      href: "mailto:remasalsulami962@gmail.com",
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
