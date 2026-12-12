import { beforeEach, describe, expect, it, vi } from "vitest";

import { defaultSettings } from "./defaultSettings";
import { getSettings } from "./getSettings";

const store: Record<string, unknown> = {};
const syncStore: Record<string, unknown> = {};

vi.mock("webextension-polyfill", () => ({
  storage: {
    local: {
      get: (key: string) => Promise.resolve({ [key]: store[key] }),
      set: (values: Record<string, unknown>) => {
        Object.assign(store, values);

        return Promise.resolve();
      },
    },
    sync: {
      get: (key: string) => Promise.resolve({ [key]: syncStore[key] }),
    },
  },
}));

describe("getSettings", () => {
  beforeEach(() => {
    delete store.settings;
    delete store.photoAccentMigrated;
    delete syncStore.backgroundSettings;
  });

  it("returns the defaults when nothing is saved", async () => {
    expect(await getSettings()).toEqual(defaultSettings);
  });

  it("keeps saved background themes instead of adding the defaults", async () => {
    store.settings = { backgrounds: { themes: ["safari"] } };

    expect((await getSettings()).backgrounds.themes).toEqual(["safari"]);
  });

  it("fills in settings added after the user last saved", async () => {
    store.settings = {
      sidebar: { ...defaultSettings.sidebar, isOpen: true },
      homescreen: defaultSettings.homescreen,
    };

    const settings = await getSettings();

    expect(settings.sidebar.isOpen).toBe(true);
    expect(settings.backgrounds.themes).toEqual([]);
  });

  it("prefers the synced background settings", async () => {
    store.settings = { backgrounds: { themes: ["safari"] } };
    syncStore.backgroundSettings = { themes: ["holland"] };

    expect((await getSettings()).backgrounds.themes).toEqual(["holland"]);
  });

  it("moves Blue and Rainbow to the photo accent, once", async () => {
    for (const accent of ["sky", "rainbow"]) {
      delete store.photoAccentMigrated;
      store.settings = {
        appearance: { ...defaultSettings.appearance, accent },
      };

      expect((await getSettings()).appearance.accent).toBe("photo");
      expect(store.settings).toMatchObject({ appearance: { accent: "photo" } });
    }

    store.settings = {
      appearance: { ...defaultSettings.appearance, accent: "sky" },
    };

    expect((await getSettings()).appearance.accent).toBe("sky");
  });

  it("keeps another accent", async () => {
    store.settings = {
      appearance: { ...defaultSettings.appearance, accent: "violet" },
    };

    expect((await getSettings()).appearance.accent).toBe("violet");
    expect(store.photoAccentMigrated).toBe(true);
  });
});
