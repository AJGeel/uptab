import { accentForColour, RAMP_STEPS } from "./accent";
import { darkGreysFor } from "./neutrals";
import { formatOklch, hexToOklch, oklchToHex } from "./oklch";

/**
 * Every variable the photo accent can set, so all of them can be cleared:
 * the sky ramp, text on it, and the dark theme's greys.
 */
export const PHOTO_ACCENT_VARS = [
  ...RAMP_STEPS.map((step) => `--color-sky-${step}`),
  "--color-on-accent",
  ...Object.keys(darkGreysFor(0)),
];

/**
 * The page's colours for a photo's colour ("#rrggbb"), in one theme. Like the
 * accents in tailwind.css, they swap the sky ramp, but as inline values on
 * :root, which beat its dark-theme rules: so the dark theme's remapping is
 * done here, and the values only hold for the theme they're made for.
 */
export const photoAccentVars = (
  hex: string,
  theme: "light" | "dark",
): Record<string, string> => {
  const color = hexToOklch(hex);
  const { ramp, light, dark } = accentForColour(color);
  const steps = Object.fromEntries(
    RAMP_STEPS.map((step) => [`--color-sky-${step}`, oklchToHex(ramp[step])]),
  );

  if (theme === "light") {
    return {
      ...steps,
      "--color-sky-500": oklchToHex(light.fill),
      "--color-sky-600": oklchToHex(light.text),
      "--color-sky-800": oklchToHex(light.strongText),
      "--color-on-accent": oklchToHex(light.onFill),
    };
  }

  const greys = Object.entries(darkGreysFor(color.h)).map(([name, value]) => [
    name,
    formatOklch(value),
  ]);

  return {
    ...steps,
    "--color-sky-50": `color-mix(in oklab, ${oklchToHex(dark.fill)} 15%, transparent)`,
    "--color-sky-300": oklchToHex(dark.text),
    "--color-sky-500": oklchToHex(dark.fill),
    "--color-sky-600": oklchToHex(dark.text),
    "--color-on-accent": oklchToHex(dark.onFill),
    ...Object.fromEntries(greys),
  };
};
