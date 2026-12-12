import { describe, expect, it } from "vitest";

import { accentForColour, pickAccent, rampForHue } from "./accent";
import { contrast, oklchToHex, rgbToOklch } from "./oklch";
import { UPTAB_ACCENTS } from "./uptabAccents";

// Mirrors UpTab Web's accent.test.ts, for the parts UpTab has.

/** A photo as raw RGB pixels: `count` pixels of each colour. */
const photo = (...parts: [rgb: [number, number, number], count: number][]) =>
  new Uint8Array(
    parts.flatMap(([rgb, count]) =>
      Array.from({ length: count }, () => rgb).flat(),
    ),
  );

const WHITE = rgbToOklch({ r: 255, g: 255, b: 255 });

describe("accent", () => {
  it("converts to OKLCH and back", () => {
    expect(oklchToHex(rgbToOklch({ r: 0x13, g: 0x8c, b: 0xd0 }))).toBe(
      "#138cd0",
    );
  });

  it("has no accent for a grey photo", () => {
    expect(
      pickAccent(photo([[200, 200, 200], 900], [[30, 30, 30], 100])),
    ).toBeNull();
  });

  it("picks a vivid subject over a large dull sky", () => {
    const pick = pickAccent(
      photo([[140, 180, 210], 850], [[210, 90, 50], 150]),
    );

    expect(pick?.h).toBeGreaterThan(20);
    expect(pick?.h).toBeLessThan(60);
  });

  it("reproduces UpTab's own accents at their hues", () => {
    for (const accent of UPTAB_ACCENTS) {
      const {
        500: [l, , h],
      } = accent.ramp;

      expect(rampForHue(h)[500].l).toBeCloseTo(l, 3);
    }
  });

  it("fills with the photo's own colour, and keeps text in a pastel readable", () => {
    const pastel = rgbToOklch({ r: 0xe6, g: 0x90, b: 0xa6 });
    const { light, dark } = accentForColour(pastel);

    expect(oklchToHex(light.fill)).toBe("#e690a6");
    expect(light.onFill.l).toBeLessThan(0.5);
    expect(contrast(light.text, WHITE)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(light.strongText, WHITE)).toBeGreaterThanOrEqual(4.5);
    expect(dark.text.l).toBeGreaterThan(0.5);
  });

  it("brightens a colour too dark to show as a fill", () => {
    expect(accentForColour({ l: 0.3, c: 0.08, h: 20 }).dark.fill.l).toBeCloseTo(
      0.45,
    );
  });

  it("keeps white text on a fill dark enough for it", () => {
    expect(accentForColour({ l: 0.5, c: 0.2, h: 277 }).light.onFill.l).toBe(
      WHITE.l,
    );
  });
});
