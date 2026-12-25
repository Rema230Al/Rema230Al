const STRETCH = 0.68;

export function badgeDrop(fall: number, seconds: number, height: number) {
  const left = 1 - fall;
  const swing = (size: number, rate: number, decay: number) => size * Math.exp(-decay * seconds) * Math.sin(rate * seconds);
  return {
    y: height * (1 - fall ** 1.5) - swing(STRETCH, 12, 4.6),
    swing: swing(0.13, 3.3, 1.1),
    roll: 0.5 * left - swing(0.2, 6.4, 1.6),
    pitch: -0.35 * left + swing(0.26, 7.5, 2),
  };
}
