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
  const signature = scene.querySelector<SVGPathElement>("[data-sign]")!;
  const signatureLength = signature.getTotalLength();
  const button = preview.querySelector("button")!;
  button.hidden = !showReplay;
  preview.hidden = false;

  // The pencil tip is at (52,584) in the original 305 by 595 illustration.
  // Use the same path length for the stroke and the tip, even through crossings.
  const motion = { writing: 0, dock: 0, flight: 0, exit: 0 };
  const place = () => {
    const box = figure.getBoundingClientRect();
    const origin = hero.getBoundingClientRect();
    const restX = box.left + box.width * 52 / 305;
    const restY = box.top + box.height * 584 / 595;
    signature.style.strokeDashoffset = String(1 - motion.writing);
    if (motion.dock < 1) {
      // Convert the underline's viewBox to screen pixels before returning to the arm.
      const tip = signature.getPointAtLength(signatureLength * motion.writing)
        .matrixTransform(signature.getScreenCTM()!);
      const free = 1 - motion.dock;
      const dx = (tip.x - restX) * free;
      const dy = (tip.y - restY) * free - Math.sin(Math.PI * motion.dock) * box.height * .12;
      pencil.style.transform = `translate(${dx}px, ${dy}px) rotate(${32 * free}deg) scale(${1 - .34 * free})`;
      return;
    }
    const point = path.getPointAtLength(progress.p * path.getTotalLength())
      .matrixTransform(path.getScreenCTM()!);
    const t = motion.flight;
    const lift = Math.sin(t * Math.PI);
    const angle = 54 - 28 * progress.p + 9 * Math.sin(progress.p * Math.PI * 4);
    const dx = (point.x - restX) * t - motion.exit * box.width;
    const dy = (point.y - restY) * t - lift * origin.height * .16 + motion.exit * box.height * .45;
    pencil.style.transform = `translate(${dx}px, ${dy}px) rotate(${angle * t}deg) scale(${1 - .41 * t})`;
    paint();
  };

  const tl = gsap.timeline({ paused: true, onUpdate: place, onComplete: () => {
    scene.hidden = true;
    button.disabled = false;
    lock(false);
  } });
  tl.fromTo(scene.querySelector("strong"), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .22 }, 0)
    .fromTo(figure, { opacity: 0 }, { opacity: 1, duration: .16 }, 0)
    .to(motion, { writing: 1, duration: .62, ease: "sine.inOut" }, .1)
    .to(motion, { dock: 1, duration: .31, ease: "sine.inOut" })
    .to(motion, { flight: 1, duration: .58, ease: "sine.inOut" }, "+=.13")
    .fromTo(scene.querySelectorAll("strong, [data-person]"), { opacity: 1 }, { opacity: 0, duration: .26, immediateRender: false }, 1.2)
    .fromTo(scene, { "--paper-opacity": 1 }, { "--paper-opacity": 0, duration: .32 }, 1.32)
    .call(reveal, [], 1.4)
    .fromTo(progress, { p: 0 }, { p: 1, duration: 1.3, ease: "sine.inOut" }, 1.74)
    .to(motion, { exit: 1, duration: .16, ease: "power1.in" })
    // Stretch the complete handoff to five seconds, keeping the pen and ink in sync.
    .timeScale(0.64);

  const replay = () => {
    button.disabled = true;
    scene.hidden = false;
    lock(true);
    tl.restart();
    place();
  };
  button.addEventListener("click", replay);
  replay();
  return () => {
    button.removeEventListener("click", replay);
    tl.kill();
    preview.hidden = true;
  };
}
