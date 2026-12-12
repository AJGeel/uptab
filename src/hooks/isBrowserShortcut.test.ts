import { describe, expect, it } from "vitest";

import { isBrowserShortcut } from "./isBrowserShortcut";

const press = (init: Partial<KeyboardEvent>, isAltGraph = false) =>
  ({
    metaKey: false,
    ctrlKey: false,
    getModifierState: (key: string) => key === "AltGraph" && isAltGraph,
    ...init,
  }) as KeyboardEvent;

describe("isBrowserShortcut", () => {
  it("is false for a key on its own", () => {
    expect(isBrowserShortcut(press({ key: "l" }))).toBe(false);
  });

  it("is true with ⌘, as ⌘L for the address bar", () => {
    expect(isBrowserShortcut(press({ key: "l", metaKey: true }))).toBe(true);
  });

  it("is true with Ctrl, as Ctrl+L", () => {
    expect(isBrowserShortcut(press({ key: "l", ctrlKey: true }))).toBe(true);
  });

  it("is false with AltGr, which types \\ on some layouts and reports Ctrl", () => {
    expect(isBrowserShortcut(press({ key: "\\", ctrlKey: true }, true))).toBe(
      false,
    );
  });

  it("is false with Shift, which types ?", () => {
    expect(isBrowserShortcut(press({ key: "?", shiftKey: true }))).toBe(false);
  });
});
