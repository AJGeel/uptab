import { describe, expect, it, vi } from "vitest";

// Async like the real storage, so writes in flight can overlap.
const saved: Record<string, unknown> = {};
vi.mock("webextension-polyfill", () => ({
  storage: {
    local: {
      get: async (key: string) => {
        await Promise.resolve();
        return { [key]: saved[key] };
      },
      set: async (items: Record<string, unknown>) => {
        await Promise.resolve();
        Object.assign(saved, items);
      },
    },
  },
}));

import { completeTip, getCompletedTips, tipsDoneBy } from "./completeTip";

describe("completeTip", () => {
  it("saves every tip done at once, not just the last", async () => {
    completeTip("themes");
    completeTip("hideCards");

    await vi.waitFor(async () =>
      expect(await getCompletedTips()).toEqual(["themes", "hideCards"]),
    );
  });
});

describe("tipsDoneBy", () => {
  it("counts the dark theme and an accent of your own", () => {
    expect(
      tipsDoneBy([
        { group: "appearance", key: "theme", from: "light", to: "dark" },
      ]),
    ).toEqual(["themes"]);
    expect(
      tipsDoneBy([
        { group: "appearance", key: "accent", from: "photo", to: "rose" },
      ]),
    ).toEqual(["themes"]);
    // The photo's colour is the default: going back to it isn't trying one.
    expect(
      tipsDoneBy([
        { group: "appearance", key: "accent", from: "sky", to: "photo" },
      ]),
    ).toEqual([]);
    expect(
      tipsDoneBy([
        { group: "appearance", key: "theme", from: "dark", to: "light" },
      ]),
    ).toEqual([]);
  });

  it("counts a card turned off, not on", () => {
    expect(
      tipsDoneBy([
        { group: "sidebar", key: "showBookmarks", from: true, to: false },
      ]),
    ).toEqual(["hideCards"]);
    expect(
      tipsDoneBy([
        { group: "homescreen", key: "showPhotoCredit", from: false, to: true },
      ]),
    ).toEqual([]);
  });

  it("counts a change of how often the photo changes", () => {
    expect(
      tipsDoneBy([
        {
          group: "backgrounds",
          key: "photoChange",
          from: "daily",
          to: "hourly",
        },
      ]),
    ).toEqual(["photoChange"]);
  });

  it("doesn't count the notifications' own switches as cards", () => {
    expect(
      tipsDoneBy([
        { group: "sidebar", key: "showTips", from: true, to: false },
      ]),
    ).toEqual([]);
  });
});
