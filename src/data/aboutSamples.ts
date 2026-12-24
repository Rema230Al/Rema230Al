export const PERSON = {
  name: "Remas Alsulami",
  arabicName: ["ريماس", "السلمي"],
  role: "Full-Stack Software Engineer",
  university: "University of Jeddah",
  degree: "Software Engineering",
  start: "2023",
  end: "2027",
};

export const SHORT_BIO =
  "I'm a Software Engineering student at the University of Jeddah. I build web applications from the ground up, and I'm especially interested in backend development and how the parts of a system come together.";

export const RECOGNITION = [
  { title: "Best Project Award", detail: "Medixa, web development course", date: "May 2026" },
  { title: "Hackathon finalist", detail: "Absher Tuwaiq Hackathon", date: "Dec 2025" },
  { title: "Programming Track Co-Leader", detail: "Tuwaiq Club, UJ", date: "2026–2027" },
];

type Row = [left: string, right: string];

export const RECEIPT: { rows: Row[]; field: string; value: string }[] = [
  {
    rows: [[PERSON.name, "Software Eng."]],
    field: "Name",
    value: PERSON.name,
  },
  {
    rows: [
      ["University", "Univ. of Jeddah"],
      ["Degree", PERSON.degree],
      ["Started", PERSON.start],
    ],
    field: "Studying",
    value: "Software Engineering at the University of Jeddah",
  },
  {
    rows: [
      ["Medixa", "OCR, live chat"],
      ["ReceiptVault", "OCR, JWT auth"],
      ["Atelier", "WebXR"],
      ["Bahr AI", "Astro, RTL"],
      ["Tuwaiq Survey", "29/29 replies"],
    ],
    field: "Builds",
    value: "Web applications from the ground up, frontend and backend",
  },
  {
    rows: [
      ["Best Project Award", "x1"],
      ["Hackathon finalist", "x1"],
    ],
    field: "Recognised for",
    value: "Medixa, and the Absher Tuwaiq Hackathon",
  },
  {
    rows: [["TOTAL", "Class of 2027"]],
    field: "Graduating",
    value: PERSON.end,
  },
];

export const SENTENCE: (string | { src: string; alt: string; position: string })[] = [
  "I'm Remas, a software engineering student at the University of Jeddah,",
  { src: "/assets/medixa-certificate.webp", alt: "Best Project certificate", position: "100% 0%" },
  "graduating in 2027. I build web applications",
  { src: "/assets/Project2.webp", alt: "Medixa platform", position: "50% 30%" },
  "from the ground up, frontend and backend,",
  { src: "/assets/mockP3.webp", alt: "ReceiptVault app", position: "50% 30%" },
  "and I like working out how the parts of a system come together.",
];

export const PAPERS = [
  { id: "certificate", src: "/assets/medixa-certificate.webp", width: 1170, height: 843, caption: "Best Project Award, May 2026" },
  { id: "badge", src: "/assets/hackathon.webp", width: 898, height: 1600, caption: "Absher Tuwaiq finalist, Dec 2025" },
  { id: "survey", src: "/assets/survey-programming.webp", width: 1200, height: 641, caption: "Survey for my Tuwaiq Club track" },
];
