const GRAVITY = 16;
const STRETCH_RATE = 12;
const STRETCH_DECAY = 4.6;

export const DROP_SECONDS = 3.6;

export function badgeDrop(seconds: number, height: number) {
  const caught = Math.sqrt((2 * height) / GRAVITY);
  const after = seconds - caught;
  if (after < 0) {
    const left = -after / caught;
    return { y: height - 0.5 * GRAVITY * seconds * seconds, swing: 0, roll: 0.5 * left, pitch: -0.35 * left };
  }
  const swing = (size: number, rate: number, decay: number) => size * Math.exp(-decay * after) * Math.sin(rate * after);
  return {
    y: -swing((GRAVITY * caught) / STRETCH_RATE / 1.7, STRETCH_RATE, STRETCH_DECAY),
    swing: swing(0.13, 3.3, 1.1),
    roll: -swing(0.2, 6.4, 1.6),
    pitch: swing(0.26, 7.5, 2),
  };
}
