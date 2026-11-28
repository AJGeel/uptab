import { describe, expect, it } from "vitest";

import { measureTone, widgetRegion } from "./measureTone";

const pixels = (rgb: number[], count = 4) =>
  Array.from({ length: count }, () => [...rgb, 255]).flat();

describe("measureTone", () => {
  it("gives dark text on light pixels and white text on dark ones", () => {
    expect(measureTone(pixels([240, 240, 240]))).toBe("light");
    expect(measureTone(pixels([20, 20, 30]))).toBe("dark");
  });
});

describe("widgetRegion", () => {
  it("sits in the top-left of a 16:9 photo", () => {
    expect(widgetRegion(1600, 900)).toEqual({
      left: 0,
      top: 0,
      width: 640,
      height: 90,
    });
  });

  it("skips the cropped sides of a wide photo and top of a tall one", () => {
    expect(widgetRegion(3200, 900).left).toBe(800);
    expect(widgetRegion(900, 900).top).toBe(197);
  });
});
