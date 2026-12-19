import type { AboutPage } from "@/data/content";
import AboutIcon from "./AboutIcon";
import s from "../About.module.css";

const CORNERS = ["tl", "tr", "bl", "br"];

export default function TerminalPage({ page, index, total }: { page: AboutPage; index: number; total: number }) {
  return (
    <div data-page className={s.frame}>
      {CORNERS.map((c) => (
        <span key={c} aria-hidden data-corner={c} className={s.mark} />
      ))}
      <article className={s.page}>
        <div className={s.bar}>
          <i />
          <i />
          <i />
          <span>{page.file}</span>
          <b>
            {index + 1} / {total}
          </b>
        </div>
        <div className={s.body}>
          <p className={s.cmd}>
            <em>$</em> cat {page.file}
          </p>
          <div className={s.head}>
            <div className={`${s.tile} ${s[page.tone]}`}>
              <AboutIcon name={page.icon} className={s.tileIcon} />
            </div>
            <div>
              <h3>{page.title}</h3>
              <p>{page.subtitle}</p>
            </div>
          </div>
          {page.items.length > 0 && (
            <ul>
              {page.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </div>
      </article>
    </div>
  );
}
