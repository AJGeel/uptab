import { describe, expect, it } from "vitest";

import { defaultSettings } from "./defaultSettings";
import { diffSettings, revertSettings } from "./revertSettings";
import { Settings } from "./types";

const withSidebar = (
  settings: Settings,
  changes: Partial<Settings["sidebar"]>,
): Settings => ({ ...settings, sidebar: { ...settings.sidebar, ...changes } });

describe("diffSettings", () => {
  it("finds the values that changed", () => {
    const after = withSidebar(defaultSettings, { shortlinkColumns: 3 });

    expect(diffSettings(defaultSettings, after)).toEqual([
      { group: "sidebar", key: "shortlinkColumns", from: 2, to: 3 },
    ]);
  });

  it("compares lists by what's in them", () => {
    const before: Settings = {
      ...defaultSettings,
      backgrounds: { ...defaultSettings.backgrounds, themes: ["a"] },
    };
    const same: Settings = {
      ...before,
      backgrounds: { ...before.backgrounds, themes: ["a"] },
    };

    expect(diffSettings(before, same)).toEqual([]);
  });
});

describe("revertSettings", () => {
  it("puts changed values back", () => {
    const after = withSidebar(defaultSettings, {
      shortlinkColumns: 3,
      showBookmarks: false,
    });
    const changes = diffSettings(defaultSettings, after);

    expect(revertSettings(after, changes)).toEqual(defaultSettings);
  });

  it("puts back a value that storage returned with its keys reordered", () => {
    const before = defaultSettings;
    const after: Settings = {
      ...before,
      location: {
        ...before.location,
        saved: [{ id: "x", label: "Utrecht", latitude: 52, longitude: 5 }],
      },
    };
    const changes = diffSettings(before, after);
    const fromStorage: Settings = {
      ...after,
      location: {
        ...after.location,
        saved: [{ longitude: 5, latitude: 52, label: "Utrecht", id: "x" }],
      },
    };

    expect(revertSettings(fromStorage, changes).location.saved).toEqual(
      before.location.saved,
    );
  });

  it("leaves values that changed since, and everything else", () => {
    const after = withSidebar(defaultSettings, { shortlinkColumns: 3 });
    const changes = diffSettings(defaultSettings, after);
    const later = withSidebar(after, { shortlinkColumns: 1, isOpen: true });

    expect(revertSettings(later, changes)).toEqual(later);
  });
});
