import { createParticles, iconShape } from "./particles";

// A strip of paper, twice as wide as it's tall, in the 256 by 256 box shapes are drawn in.
const STRIP_PATH = "M64,96H192V160H64Z";

const COLORS = [
  "#138cd0",
  "#25b1ff",
  "#ffb703",
  "#fb5607",
  "#ff006e",
  "#8ac926",
];

/** Frames at 60 fps the longest-lived piece is in the air. */
const LONGEST_LIFE = 220;

/**
 * One celebration: confetti shot up from both bottom corners, which then
 * flutters down. Drawn over the modals, and gone once it has landed.
 */
export const throwConfetti = () => {
  const { throwPieces, destroy } = createParticles({ zIndex: 30 });
  const strip = iconShape(STRIP_PATH);

  for (const side of ["left", "right"] as const) {
    throwPieces({
      x: side === "left" ? 0 : window.innerWidth,
      y: window.innerHeight,
      // Up and in, towards the middle of the screen.
      angle: side === "left" ? 65 : 115,
      spread: 30,
      count: 90,
      speed: [14, 24],
      gravity: 0.3,
      drag: 0.97,
      size: [10, 18],
      life: [150, LONGEST_LIFE],
      spin: [4, 12],
      sway: 1.2,
      squash: 0.6,
      shape: strip,
      colors: COLORS,
    });
  }

  setTimeout(destroy, (LONGEST_LIFE / 60) * 1000 + 500);
};

/** Frames the longest-lived piece of a burst lasts. */
const BURST_LIFE = 110;

/** A small pop of confetti from one spot, like a tip that was just done. */
export const burstConfetti = (x: number, y: number) => {
  const { throwPieces, destroy } = createParticles({ zIndex: 45 });

  throwPieces({
    x,
    y,
    angle: 90,
    spread: 160,
    count: 60,
    speed: [5, 12],
    gravity: 0.3,
    drag: 0.95,
    size: [7, 12],
    life: [70, BURST_LIFE],
    spin: [4, 12],
    sway: 0.8,
    squash: 0.6,
    shape: iconShape(STRIP_PATH),
    colors: COLORS,
  });

  setTimeout(destroy, (BURST_LIFE / 60) * 1000 + 500);
};
