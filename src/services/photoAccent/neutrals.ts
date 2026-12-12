import { Oklch } from "./oklch";

/*
 * Mirrors UpTab Web's backgrounds/utils/neutrals.ts, with every grey of the
 * dark theme rather than three.
 */

/** How far the dark greys lean from UpTab's blue to another hue: most of the way, not all. */
const LEAN = 0.7;

const radians = (degrees: number) => (degrees * Math.PI) / 180;

/** A grey, leant towards a hue in OKLab: lightness stays, so contrast does too. */
const lean = (grey: Oklch, hue: number): Oklch => {
  const a =
    grey.c *
    ((1 - LEAN) * Math.cos(radians(grey.h)) + LEAN * Math.cos(radians(hue)));
  const b =
    grey.c *
    ((1 - LEAN) * Math.sin(radians(grey.h)) + LEAN * Math.sin(radians(hue)));

  return {
    l: grey.l,
    c: Math.hypot(a, b),
    h: ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360,
  };
};

const grey = (l: number, c: number): Oklch => ({ l, c, h: 264 });

/** The dark theme's greys, as tailwind.css has them. Keep in step with it. */
const DARK_GREYS = {
  "--color-surface": grey(0.28, 0.017),
  "--color-black": grey(0.96, 0.006),
  "--color-gray-50": grey(0.31, 0.017),
  "--color-gray-100": grey(0.34, 0.017),
  "--color-gray-200": grey(0.4, 0.017),
  "--color-gray-300": grey(0.46, 0.017),
  "--color-gray-400": grey(0.62, 0.014),
  "--color-gray-500": grey(0.7, 0.011),
  "--color-gray-600": grey(0.78, 0.008),
  "--color-gray-700": grey(0.85, 0.006),
  "--color-gray-800": grey(0.91, 0.004),
  "--color-gray-900": grey(0.95, 0.003),
  "--color-gray-950": grey(0.98, 0.002),
};

export type DarkGrey = keyof typeof DARK_GREYS;

/** The dark theme's greys, leant towards a hue. */
export const darkGreysFor = (hue: number) =>
  Object.fromEntries(
    Object.entries(DARK_GREYS).map(([name, value]) => [name, lean(value, hue)]),
  ) as Record<DarkGrey, Oklch>;
