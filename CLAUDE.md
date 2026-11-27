# How to work on this portfolio

These rules apply to every task in this repo, including small updates.

## Design
- The site must not look AI-generated. Avoid generic effects: glowing gradients, neon, floating particles, glassmorphism, space and planet imagery, and decoration that has nothing to do with the content.
- One clear idea per section, built from my real work and content. Prefer simple line drawings, real typography and plenty of space over effects.
- Change only what the task asks for. Don't touch other sections, colours, fonts or layout.
- Fonts are not decided yet. Keep the fonts the project already uses unless a task says otherwise.

## Code
- Next.js (React) with TypeScript. Typed components, no `any`.
- The simplest code that does the job. No duplication: if something repeats, make it one small helper or one data array and map over it.
- No unused code, files, styles, packages or props. Remove what a change makes unused.
- Clear structure: data in `src/data`, small helpers in `src/lib`, one component per file, styles next to the component in the project's existing styling approach.
- No comments in the code.
- No over-engineering: no extra abstractions, config layers or "just in case" options.

## Animation
- GSAP with ScrollTrigger through `@gsap/react` (`useGSAP`), cleaned up on unmount. Register plugins once.
- Respect `prefers-reduced-motion`: skip the animation and show the final state.

## Skills
- Before each task, load the installed skills that fit it and follow them: the GSAP skills for any animation, and the frontend/design skill for layout and CSS.
- If unsure how an API works in this project's versions, check the official docs first. Don't guess.

## Git and running
- Work only on the current feature branch. Never commit to, push to or merge into `main`.
- Run and test with `npm run dev` only. Never run `wrangler deploy`, `npm run deploy` or any deploy script.
- One commit per task with a clear message.
- Never add Co-Authored-By, Claude, or 'Generated with Claude Code' lines to commit messages.
- When done, list the files you changed and anything you couldn't match, then stop and wait for me.
