import type { IconType } from "react-icons";
import {
  SiCss,
  SiExpress,
  SiFigma,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiMongodb,
  SiMysql,
  SiNodedotjs,
  SiOpenjdk,
  SiPostman,
  SiPython,
  SiReact,
  SiTypescript,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import { LuRefreshCw, LuScanText } from "react-icons/lu";
import { TbApi, TbCardboards, TbPlugConnected } from "react-icons/tb";

/**
 * Icons per skill name (SKILLS in content.ts). Brands use Simple Icons; items without a brand logo
 * get a generic line icon. Combined items ("X & Y") show both icons side by side.
 */
export const SKILL_ICONS: Record<string, IconType[]> = {
  "HTML & CSS": [SiHtml5, SiCss],
  JavaScript: [SiJavascript],
  TypeScript: [SiTypescript],
  Python: [SiPython],
  Java: [SiOpenjdk],
  "Tesseract.js": [LuScanText], // OCR: scanning text
  React: [SiReact],
  "Node.js": [SiNodedotjs],
  "Express.js": [SiExpress],
  WebXR: [TbCardboards], // VR headset
  WebSockets: [TbPlugConnected],
  "REST APIs": [TbApi],
  "SQL & MongoDB": [SiMysql, SiMongodb],
  "VS Code": [VscVscode],
  Figma: [SiFigma],
  "Git & GitHub": [SiGit, SiGithub],
  Postman: [SiPostman],
  "Agile & Scrum": [LuRefreshCw], // iterations
};
