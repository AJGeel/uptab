import { BackgroundImage } from "./types";

/*
 * Mirrors UpTab Web's utils/tone.ts, which sets the tone of catalogue photos:
 * the tone of the part of the photo behind the clock and weather.
 */

/** The extension's text colours (luminance): its navy, and the off-white it switches to. */
const DARK_TEXT = 0.005;
const WHITE_TEXT = 0.91;

/** The screen's shape: the photo is scaled to cover it, centred, overflow cropped. */
const SCREEN_ASPECT = 16 / 9;
/** Where the clock and weather sit, as shares of the screen. */
const REGION = { width: 0.4, height: 0.1 };

const linear = (channel: number) => {
  const value = channel / 255;

  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

const luminance = (r: number, g: number, b: number) =>
  0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);

const contrast = (a: number, b: number) =>
  (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

/** The part of a photo of this size that sits behind the widget, in pixels. */
export const widgetRegion = (width: number, height: number) => {
  const isWider = width / height > SCREEN_ASPECT;
  const shownWidth = isWider ? height * SCREEN_ASPECT : width;
  const shownHeight = isWider ? height : width / SCREEN_ASPECT;

  return {
    left: Math.round((width - shownWidth) / 2),
    top: Math.round((height - shownHeight) / 2),
    width: Math.max(1, Math.floor(shownWidth * REGION.width)),
    height: Math.max(1, Math.floor(shownHeight * REGION.height)),
  };
};

/** The tone for the widget's pixels (RGBA, as from `getImageData`). */
export const measureTone = (
  pixels: ArrayLike<number>,
): BackgroundImage["tone"] => {
  let total = 0;
  const count = pixels.length / 4;

  for (let i = 0; i < pixels.length; i += 4) {
    total += luminance(pixels[i], pixels[i + 1], pixels[i + 2]);
  }

  const mean = total / count;

  return contrast(mean, DARK_TEXT) >= contrast(mean, WHITE_TEXT)
    ? "light"
    : "dark";
};
