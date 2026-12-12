import { describe, expect, it } from "vitest";

import { accentForColour } from "./accent";
import { contrast, hexToOklch, oklchToHex } from "./oklch";
import { PHOTO_ACCENT_VARS, photoAccentVars } from "./photoAccentVars";

const PINK = "#e690a6";
const BRICK = "#b5452a";
const { ramp, light, dark } = accentForColour(hexToOklch(PINK));

/** The hue of an `oklch(…)` value. */
const hueOf = (value: string) => Number(value.match(/ ([\d.]+)\)$/)?.[1]);

describe("photoAccentVars", () => {
  it("maps the light theme to the ramp, with text dark enough to read", () => {
    const vars = photoAccentVars(PINK, "light");

    expect(vars).toMatchObject({
      "--color-sky-50": oklchToHex(ramp[50]),
      "--color-sky-300": oklchToHex(ramp[300]),
      "--color-sky-500": PINK,
      "--color-sky-600": oklchToHex(light.text),
      "--color-sky-800": oklchToHex(light.strongText),
      "--color-on-accent": oklchToHex(light.onFill),
    });
    expect(vars).not.toHaveProperty("--color-surface");
  });

  it("maps the dark theme to light text and a tint, as tailwind.css does", () => {
    const vars = photoAccentVars(PINK, "dark");

    expect(vars).toMatchObject({
      "--color-sky-50": `color-mix(in oklab, ${PINK} 15%, transparent)`,
      "--color-sky-300": oklchToHex(dark.text),
      "--color-sky-500": PINK,
      "--color-sky-600": oklchToHex(dark.text),
      "--color-sky-800": oklchToHex(ramp[800]),
      "--color-on-accent": oklchToHex(dark.onFill),
    });
  });

  it("leans the dark greys to the photo's hue, keeping their lightness", () => {
    const vars = photoAccentVars(BRICK, "dark");
    const hue = hexToOklch(BRICK).h;
    const away = (h: number) =>
      Math.min(Math.abs(h - hue), 360 - Math.abs(h - hue));

    expect(vars["--color-surface"]).toMatch(/^oklch\(28\.0% /);
    expect(vars["--color-gray-950"]).toMatch(/^oklch\(98\.0% /);
    // Most of the way from UpTab's blue (264°), not all of it
    expect(away(hueOf(vars["--color-surface"]))).toBeGreaterThan(0);
    expect(away(hueOf(vars["--color-surface"]))).toBeLessThan(away(264) / 2);
  });

  it("keeps dark-theme link text readable on the leant surface", () => {
    const vars = photoAccentVars(BRICK, "dark");
    const surface = vars["--color-surface"].match(
      /oklch\(([\d.]+)% ([\d.]+) ([\d.]+)\)/,
    )!;

    expect(
      contrast(hexToOklch(vars["--color-sky-600"]), {
        l: Number(surface[1]) / 100,
        c: Number(surface[2]),
        h: Number(surface[3]),
      }),
    ).toBeGreaterThanOrEqual(4.4);
  });

  it("only sets variables it can clear", () => {
    for (const theme of ["light", "dark"] as const) {
      expect(PHOTO_ACCENT_VARS).toEqual(
        expect.arrayContaining(Object.keys(photoAccentVars(PINK, theme))),
      );
    }
  });
});
