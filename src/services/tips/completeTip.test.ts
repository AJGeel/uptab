import { describe, expect, it, vi } from "vitest";

vi.mock("webextension-polyfill", () => ({ storage: { local: {} } }));

import { tipsDoneBy } from "./completeTip";

describe("tipsDoneBy", () => {
  it("counts the dark theme and the rainbow accent", () => {
    expect(
      tipsDoneBy([
        { group: "appearance", key: "theme", from: "light", to: "dark" },
      ]),
    ).toEqual(["themes"]);
    expect(
      tipsDoneBy([
        { group: "appearance", key: "accent", from: "sky", to: "rainbow" },
      ]),
    ).toEqual(["themes"]);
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
