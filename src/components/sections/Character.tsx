import s from "./Character.module.css";

export function Presenter() {
  return (
    <svg className="mascot mascot-hero" aria-hidden="true" viewBox="0 0 595 498">
      <defs>
        <image id="presenter" href="/mascot/hero.webp" width="595" height="498" />
        <clipPath id="hair"><path d="M180 0H595V275L437 272L428 253Q407 283 373 274L180 320Z" /></clipPath>
        <clipPath id="palm"><path d="M0 200H178V326L124 351H0Z" /></clipPath>
        <clipPath id="jacket"><path d="M0 342H124L178 319H180L373 274Q407 283 428 253L437 272L595 275V498H0Z" /></clipPath>
      </defs>
      <g data-presenter="">
      <g data-gesture="" style={{ transformOrigin: "149px 327px" }}>
        <g className={s.hand}><use href="#presenter" clipPath="url(#palm)" /></g>
      </g>
      <path d="M374 259L382 296L429 279L423 248Z" fill="white" />
      <use href="#presenter" clipPath="url(#jacket)" />
      <g data-nod="">
        <g className={s.head}>
          <use href="#presenter" clipPath="url(#hair)" />
          <g fill="white"><circle cx="337" cy="181" r="9"/><circle cx="395" cy="164" r="9"/></g>
          <g className={s.gaze}>
            {[ [337,181], [395,164] ].map(([x,y]) => (
              <g key={x} transform={`translate(${x} ${y}) rotate(-15)`}>
                <ellipse className={s.eye} rx="5.4" ry="5.4" />
              </g>
            ))}
          </g>
        </g>
      </g>
      </g>
    </svg>
  );
}

export function Coder() {
  return (
    <svg className="mascot mascot-skills" aria-hidden="true" viewBox="0 0 500 600">
      <defs>
        <image id="coder" href="/mascot/skills.webp" width="500" height="600" />
        <clipPath id="code"><path d="M350 50H498V154H350Z" /></clipPath>
        <clipPath id="body"><path d="M0 0H350V154H500V545H0Z" /></clipPath>
      </defs>
      <ellipse className={s.shadow} cx="228" cy="566" rx="130" ry="12" fill="#1b1b1d" opacity=".14" />
      <g className={s.float}>
        <use href="#coder" clipPath="url(#body)" />
        <g data-symbol="">
          <g className={s.code}><use href="#coder" clipPath="url(#code)" /></g>
        </g>
      </g>
    </svg>
  );
}

export function Walker({ prefix = "projects" }: { prefix?: string }) {
  return (
    <svg className="mascot mascot-projects" aria-hidden="true" viewBox="0 0 505 660">
      <defs>
        <clipPath id={prefix + "-folder"}><path d="M0 0H505V375H355L300 325L285 330L260 350L234 338L0 365Z" /></clipPath>
        <g id={prefix + "-trouser"} stroke="#101010" fill="white" strokeWidth="6" strokeLinejoin="round">
          <path d="M-24 262L-24 319Q12 326 72 316Q98 299 46 298L17 282V262Z"/>
          <path d="M-39 -10Q-48 128 -56 277Q-4 289 57 277L38 -10Z"/>
          <path d="M-27 83L-29 226L-21 178Z" fill="#111" stroke="none"/>
        </g>
      </defs>
      <ellipse cx="255" cy="645" rx="185" ry="8" fill="#1b1b1d" opacity=".12"/>
      <g data-stride="">
        <g transform="translate(252 318)">
          <g data-back-leg="" transform="rotate(34)"><use href={"#" + prefix + "-trouser"}/></g>
          <g data-front-leg="" transform="rotate(-34)"><use href={"#" + prefix + "-trouser"}/></g>
        </g>
        <image href="/mascot/projects.webp" width="505" height="605" clipPath={"url(#" + prefix + "-folder)"} />
      </g>
    </svg>
  );
}
