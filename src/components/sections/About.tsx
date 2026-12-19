import Image from "next/image";
import { ABOUT } from "@/data/content";
import TerminalPage from "./about/TerminalPage";
import AboutIcon from "./about/AboutIcon";
import s from "./About.module.css";

export default function About({ active }: { active: number }) {
  return (
    <section id="about" aria-labelledby="about-title" className={s.about}>
      <div>
        <Image className="mascot mascot-about" src="/mascot/about.webp" alt="" width={305} height={595} />
        <p className={s.label}>{ABOUT.chapter}</p>
        <h2 id="about-title" className={s.title}>
          {ABOUT.title}
        </h2>
        <p className={s.bio}>{ABOUT.desc}</p>
      </div>

      <div>
        <div data-stage className={s.stage}>
          {ABOUT.pages.map((page, i) => (
            <TerminalPage key={page.file} page={page} index={i} total={ABOUT.pages.length} />
          ))}
        </div>
        <ul className={s.pills}>
          {ABOUT.pages.map((page, i) => (
            <li key={page.file} data-pill className={`${s.pill} ${i === active ? s.on : ""}`}>
              <AboutIcon name={page.icon} className={s.pillIcon} />
              {page.tab}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
