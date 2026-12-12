import { describe, expect, it } from "vitest";

import { LOCAL_THEME } from "./localPhotos";
import {
  getEnabledImages,
  getEnabledThemes,
  getNewThemes,
  orderImages,
  pickDailyImage,
} from "./pickDailyImage";
import { BackgroundImage, Catalogue } from "./types";

const image = (id: string, theme = "holland"): BackgroundImage => ({
  id,
  theme,
  author: null,
  link: null,
  color: "#000000",
  tone: "light",
  accent: null,
  sources: [{ width: 1920, url: `https://example.com/${id}.webp` }],
  thumbnail: null,
});

const images = Array.from({ length: 20 }, (_, i) => image(`photo-${i}`));

describe("pickDailyImage", () => {
  it("picks the same photo for the same date", () => {
    const first = pickDailyImage(images, "2026-10-18");

    expect(first).toBeDefined();
    expect(pickDailyImage(images, "2026-10-18")).toBe(first);
  });

  it("spreads consecutive dates across the photos", () => {
    const week = Array.from(
      { length: 7 },
      (_, i) => pickDailyImage(images, `2026-10-${10 + i}`)?.id,
    );

    expect(new Set(week).size).toBeGreaterThan(3);
  });

  it("keeps today's stored pick", () => {
    const stored = { date: "2026-10-18", imageId: "photo-7" };

    expect(pickDailyImage(images, "2026-10-18", stored)?.id).toBe("photo-7");
  });

  it("ignores a stored pick from another day", () => {
    const stored = { date: "2026-10-17", imageId: "photo-7" };

    expect(pickDailyImage(images, "2026-10-18", stored)).toBe(
      pickDailyImage(images, "2026-10-18"),
    );
  });

  it("ignores a stored photo that's no longer available", () => {
    const stored = { date: "2026-10-18", imageId: "removed" };

    expect(pickDailyImage(images, "2026-10-18", stored)).toBe(
      pickDailyImage(images, "2026-10-18"),
    );
  });

  it("keeps the pick when other photos are added or removed", () => {
    const pick = pickDailyImage(images, "2026-10-18")!;
    const others = images.filter((image) => image !== pick);

    expect(pickDailyImage([image("local-1"), ...images], "2026-10-18")).toBe(
      pick,
    );
    expect(pickDailyImage([...others.slice(5), pick], "2026-10-18")).toBe(pick);
  });

  it("returns nothing without photos", () => {
    expect(pickDailyImage([], "2026-10-18")).toBeUndefined();
  });
});

describe("orderImages", () => {
  it("is the same every time, and holds every photo once", () => {
    const order = orderImages(images, "2026-10-18");

    expect(orderImages([...images].reverse(), "2026-10-18")).toEqual(order);
    expect(new Set(order).size).toBe(images.length);
  });

  it("differs per date", () => {
    expect(orderImages(images, "2026-10-18")).not.toEqual(
      orderImages(images, "2026-10-19"),
    );
  });

  it("starts with the daily pick", () => {
    expect(orderImages(images, "2026-10-18")[0]).toBe(
      pickDailyImage(images, "2026-10-18"),
    );
  });
});

describe("getEnabledImages", () => {
  const catalogue: Catalogue = {
    themes: [
      { id: "holland", name: "Holland", coverImageIds: [] },
      { id: "safari", name: "Safari", coverImageIds: [] },
    ],
    images: [image("windmill"), image("lion", "safari")],
  };

  it("returns photos from the enabled themes", () => {
    expect(getEnabledImages(catalogue, ["safari"]).map((i) => i.id)).toEqual([
      "lion",
    ]);
  });

  it("ignores themes that are no longer in the catalogue", () => {
    expect(
      getEnabledImages(catalogue, ["safari", "removed"]).map((i) => i.id),
    ).toEqual(["lion"]);
  });

  it("returns every photo when no enabled theme is left", () => {
    expect(getEnabledImages(catalogue, ["removed"]).map((i) => i.id)).toEqual([
      "windmill",
      "lion",
    ]);
    expect(getEnabledImages(catalogue, []).map((i) => i.id)).toEqual([
      "windmill",
      "lion",
    ]);
  });
});

describe("getEnabledThemes", () => {
  const catalogue: Catalogue = {
    themes: [
      { id: "holland", name: "Holland", coverImageIds: [] },
      { id: "safari", name: "Safari", coverImageIds: [] },
      { id: "empty", name: "Empty", coverImageIds: [] },
    ],
    images: [image("windmill"), image("lion", "safari")],
  };

  it("keeps enabled themes that have photos, in catalogue order", () => {
    expect(getEnabledThemes(catalogue, ["safari", "holland"])).toEqual([
      "holland",
      "safari",
    ]);
  });

  it("drops themes without photos or no longer in the catalogue", () => {
    expect(getEnabledThemes(catalogue, ["empty", "removed", "safari"])).toEqual(
      ["safari"],
    );
  });

  it("uses every theme with photos when none is enabled", () => {
    expect(getEnabledThemes(catalogue, [])).toEqual(["holland", "safari"]);
    expect(getEnabledThemes(catalogue, ["removed"])).toEqual([
      "holland",
      "safari",
    ]);
  });

  describe("with known themes", () => {
    it("turns on a theme added since then", () => {
      expect(getEnabledThemes(catalogue, [], ["holland"])).toEqual([
        "holland",
        "safari",
      ]);
    });

    it("adds it to the themes the user picked", () => {
      expect(getEnabledThemes(catalogue, ["holland"], ["holland"])).toEqual([
        "holland",
        "safari",
      ]);
    });

    it("leaves a known theme the user didn't pick off", () => {
      expect(
        getEnabledThemes(catalogue, ["holland"], ["holland", "safari"]),
      ).toEqual(["holland"]);
    });

    it("doesn't turn new themes on for someone with only their own photos", () => {
      const withLocal: Catalogue = {
        themes: [
          { id: LOCAL_THEME, name: "My photos", coverImageIds: [] },
          ...catalogue.themes,
        ],
        images: [
          { ...catalogue.images[0], id: "mine", theme: LOCAL_THEME },
          ...catalogue.images,
        ],
      };

      expect(getEnabledThemes(withLocal, [LOCAL_THEME], ["holland"])).toEqual([
        LOCAL_THEME,
      ]);
    });
  });
});

describe("getNewThemes", () => {
  const catalogue: Catalogue = {
    themes: [
      { id: "holland", name: "Holland", coverImageIds: [] },
      { id: "safari", name: "Safari", coverImageIds: [] },
      { id: "empty", name: "Empty", coverImageIds: [] },
      { id: LOCAL_THEME, name: "My photos", coverImageIds: [] },
    ],
    images: [
      image("windmill"),
      image("lion", "safari"),
      image("mine", LOCAL_THEME),
    ],
  };

  it("lists themes with photos that aren't known yet", () => {
    expect(getNewThemes(catalogue, ["holland"])).toEqual(["safari"]);
  });

  it("has none before any themes are recorded", () => {
    expect(getNewThemes(catalogue, [])).toEqual([]);
  });
});
