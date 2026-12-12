import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  applyAccent,
  recallPhotoColour,
  rememberPhotoColour,
  restoreAccent,
} from "./accents";

const dataset: Record<string, string | undefined> = {};
const styles = new Map<string, string>();
const storage = new Map<string, string>();

beforeEach(() => {
  delete dataset.accent;
  delete dataset.theme;
  styles.clear();
  storage.clear();
  vi.stubGlobal("document", {
    documentElement: {
      dataset,
      style: {
        setProperty: (name: string, value: string) => styles.set(name, value),
        removeProperty: (name: string) => styles.delete(name),
      },
    },
  });
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
});

const PINK = "#e690a6";

describe("accents", () => {
  it("sets the accent on the page, and remembers it", () => {
    applyAccent("violet", null);

    expect(dataset.accent).toBe("violet");
    expect(storage.get("uptab.accent")).toBe("violet");
  });

  it("leaves the page in its own colours for the default accent", () => {
    applyAccent("violet", null);
    applyAccent("sky", null);

    expect(dataset.accent).toBeUndefined();
  });

  it("puts the photo's colour on the page, and clears it for another accent", () => {
    applyAccent("photo", PINK);

    expect(styles.get("--color-sky-500")).toBe(PINK);

    applyAccent("rose", PINK);

    expect(styles.has("--color-sky-500")).toBe(false);
    expect(styles.has("--color-on-accent")).toBe(false);
  });

  it("is Blue for a photo without a colour", () => {
    applyAccent("photo", PINK);
    applyAccent("photo", null);

    expect([...styles.keys()].some((name) => name.startsWith("--color"))).toBe(
      false,
    );
  });

  it("writes the colours for the current theme", () => {
    dataset.theme = "dark";
    applyAccent("photo", PINK);

    expect(styles.get("--color-sky-50")).toContain("color-mix");
    expect(styles.has("--color-surface")).toBe(true);

    dataset.theme = "light";
    applyAccent("photo", PINK);

    expect(styles.has("--color-surface")).toBe(false);
  });

  it("shows the photo's colour on its swatch, whatever the accent", () => {
    applyAccent("violet", PINK);

    expect(styles.get("--photo-swatch")).toBe(PINK);

    applyAccent("violet", null);

    expect(styles.has("--photo-swatch")).toBe(false);
  });

  it("brings back the last accent", () => {
    storage.set("uptab.accent", "rose");
    restoreAccent({ withPhoto: true });

    expect(dataset.accent).toBe("rose");
  });

  it("brings back the last photo's colour, only on a page with a photo", () => {
    storage.set("uptab.accent", "photo");
    rememberPhotoColour(PINK);

    restoreAccent({ withPhoto: false });

    expect(styles.has("--color-sky-500")).toBe(false);

    restoreAccent({ withPhoto: true });

    expect(styles.get("--color-sky-500")).toBe(PINK);
  });

  it("forgets the photo's colour when it has none", () => {
    rememberPhotoColour(PINK);
    rememberPhotoColour(null);

    expect(storage.has("uptab.photoAccent")).toBe(false);
  });

  it("ignores a value it doesn't know", () => {
    storage.set("uptab.accent", "rainbow");
    restoreAccent({ withPhoto: true });

    expect(dataset.accent).toBeUndefined();
  });

  it("ignores a photo's colour that isn't one, and is Blue", () => {
    storage.set("uptab.accent", "photo");

    for (const value of ["url(https://example.com)", "#abc", "garbage"]) {
      storage.set("uptab.photoAccent", value);

      expect(recallPhotoColour()).toBeNull();

      restoreAccent({ withPhoto: true });

      expect(styles.size).toBe(0);
    }
  });
});
