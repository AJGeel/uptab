/*
 * Mirrors UpTab Web's backgrounds/utils/oklch.ts.
 *
 * OKLCH colour maths: conversion to and from sRGB, gamut fitting and WCAG contrast.
 */

export type Oklch = { l: number; c: number; h: number };
type Rgb = { r: number; g: number; b: number };

const toLinear = (channel: number) => {
  const value = channel / 255;

  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

const fromLinear = (value: number) =>
  value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055;

export const rgbToOklch = ({ r, g, b }: Rgb): Oklch => {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb,
  );
  const m = Math.cbrt(
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb,
  );
  const s = Math.cbrt(
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb,
  );
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    c: Math.hypot(a, bb),
    h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360,
  };
};

/** Linear sRGB, unclamped, so callers can tell whether it fits the gamut. */
const oklchToLinear = ({ l, c, h }: Oklch) => {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const lc = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mc = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const sc = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return [
    4.0767416621 * lc - 3.3077115913 * mc + 0.2309699292 * sc,
    -1.2684380046 * lc + 2.6097574011 * mc - 0.3413193965 * sc,
    -0.0041960863 * lc - 0.7034186147 * mc + 1.707614701 * sc,
  ];
};

const inGamut = (color: Oklch) =>
  oklchToLinear(color).every((value) => value >= -0.0001 && value <= 1.0001);

/** Lowers chroma until the colour fits sRGB, keeping lightness and hue. */
export const fitGamut = (color: Oklch): Oklch => {
  if (inGamut(color)) {
    return color;
  }

  let [low, high] = [0, color.c];

  for (let step = 0; step < 20; step++) {
    const mid = (low + high) / 2;

    [low, high] = inGamut({ ...color, c: mid }) ? [mid, high] : [low, mid];
  }

  return { ...color, c: low };
};

export const oklchToHex = (color: Oklch) =>
  `#${oklchToLinear(fitGamut(color))
    .map((value) =>
      Math.round(Math.min(1, Math.max(0, fromLinear(value))) * 255),
    )
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")}`;

export const formatOklch = ({ l, c, h }: Oklch) =>
  `oklch(${(l * 100).toFixed(1)}% ${c.toFixed(3)} ${h.toFixed(0)})`;

const luminance = (color: Oklch) => {
  const [r, g, b] = oklchToLinear(fitGamut(color)).map((value) =>
    Math.min(1, Math.max(0, value)),
  );

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2 contrast ratio, 1 to 21. */
export const contrast = (one: Oklch, other: Oklch) => {
  const [light, dark] = [luminance(one), luminance(other)].toSorted(
    (a, b) => b - a,
  );

  return (light + 0.05) / (dark + 0.05);
};

export const hexToOklch = (hex: string) =>
  rgbToOklch({
    r: parseInt(hex.slice(1, 3), 16),
    g: parseInt(hex.slice(3, 5), 16),
    b: parseInt(hex.slice(5, 7), 16),
  });
