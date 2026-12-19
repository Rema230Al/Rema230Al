import { gsap } from "@/lib/gsap";
import { BRAND } from "@/data/content";
import s from "./PencilSplash.module.css";

export default function PencilSplash() {
  return (
    <div data-pencil-preview="" hidden>
      <div className={s.scene} data-scene="" aria-hidden="true">
        <strong>{BRAND.first}<br />{BRAND.last}
          <svg viewBox="0 0 500 70">
            <path data-sign="" d="M8 40 C160 5 330 0 282 46 S166 39 303 32 Q425 20 490 35" pathLength="1" />
          </svg>
        </strong>
        <div className={s.figure}>
          <svg viewBox="0 0 305 595" data-person="">
            <clipPath id="without-pencil">
              <path d="M0 0H305V595H87V199L80 197Q51 182 26 188H0Z" />
            </clipPath>
            <image href="/mascot/about.webp" width="305" height="595" clipPath="url(#without-pencil)" />
          </svg>
          <svg className={s.pencil} data-pencil="" viewBox="0 0 305 595">
            <clipPath id="only-pencil">
              <path d="M10 187Q51 180 81 196L86 204V595H10Z" />
            </clipPath>
            <image href="/mascot/about.webp" width="305" height="595" clipPath="url(#only-pencil)" />
          </svg>
        </div>
      </div>
      <button type="button" className={s.replay}>↻ Replay pencil</button>
    </div>
  );
}

export function setupPencilSplash(
  hero: HTMLElement,
  path: SVGPathElement,
  progress: { p: number },
  paint: () => void,
  reveal: () => void,
  lock: (on: boolean) => void,
  showReplay: boolean,
) {
  const preview = hero.querySelector<HTMLElement>("[data-pencil-preview]")!;
  const scene = preview.querySelector<HTMLElement>("[data-scene]")!;
  const pencil = preview.querySelector<SVGSVGElement>("[data-pencil]")!;
  const figure = pencil.parentElement!;
  const button = preview.querySelector("button")!;
  button.hidden = !showReplay;
  preview.hidden = false;

  // The pencil tip is at (52,584) in the original 305 by 595 illustration.
  // Use the same path length for the stroke and the tip, even through crossings.
  const motion = { flight: 0, exit: 0 };
  const place = () => {
    const box = figure.getBoundingClientRect();
    const origin = hero.getBoundingClientRect();
    const x = box.left - origin.left + box.width * 52 / 305;
    const y = box.top - origin.top + box.height * 584 / 595;
    const point = path.getPointAtLength(progress.p * path.getTotalLength());
    const t = motion.flight;
    const lift = Math.sin(t * Math.PI);
    const angle = 54 - 28 * progress.p + 9 * Math.sin(progress.p * Math.PI * 4);
    const dx = (point.x - x) * t - motion.exit * box.width;
    const dy = (point.y - y) * t - lift * origin.height * .16 + motion.exit * box.height * .45;
    pencil.style.transform = `translate(${dx}px, ${dy}px) rotate(${angle * t}deg) scale(${1 - .41 * t})`;
    paint();
  };

  const tl = gsap.timeline({ paused: true, onUpdate: place, onComplete: () => {
    scene.hidden = true;
    button.disabled = false;
    lock(false);
  } });
  tl.fromTo(scene.querySelector("strong"), { y: 25, opacity: 0 }, { y: 0, opacity: 1, duration: .42 }, 0)
    .fromTo(figure, { opacity: 0 }, { opacity: 1, duration: .35 }, .08)
    .fromTo(scene.querySelector("[data-sign]"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: .7, ease: "power2.inOut" }, .25)
    .fromTo(motion, { flight: 0 }, { flight: 1, duration: .82, ease: "power2.inOut" }, 1)
    .fromTo(scene.querySelectorAll("strong, [data-person]"), { opacity: 1 }, { opacity: 0, duration: .28, immediateRender: false }, 1.08)
    .fromTo(scene, { "--paper-opacity": 1 }, { "--paper-opacity": 0, duration: .36 }, 1.3)
    .call(reveal, [], 1.43)
    .fromTo(progress, { p: 0 }, { p: 1, duration: 2.1, ease: "sine.inOut" }, 1.82)
    .to(motion, { exit: 1, duration: .28, ease: "power1.in" });

  const replay = () => {
    button.disabled = true;
    scene.hidden = false;
    lock(true);
    tl.restart();
  };
  button.addEventListener("click", replay);
  replay();
  return () => {
    button.removeEventListener("click", replay);
    tl.kill();
    preview.hidden = true;
  };
}
