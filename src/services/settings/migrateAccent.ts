import { storage } from "webextension-polyfill";

import { Settings } from "./types";

/** Set once the accent has been moved over, so a later pick stays. */
const MIGRATED_KEY = "photoAccentMigrated";

/**
 * Moves everyone to the photo accent, the new default, whatever their accent
 * was (Rainbow is gone). Once: an accent picked after it stays.
 */
export const migrateAccent = async (
  saved: Partial<Settings> | undefined,
): Promise<Partial<Settings> | undefined> => {
  const { [MIGRATED_KEY]: isMigrated } = await storage.local.get(MIGRATED_KEY);

  if (isMigrated) {
    return saved;
  }

  const migrated =
    saved?.appearance && saved.appearance.accent !== "photo"
      ? {
          ...saved,
          appearance: { ...saved.appearance, accent: "photo" as const },
        }
      : saved;

  try {
    await storage.local.set({
      [MIGRATED_KEY]: true,
      ...(migrated !== saved && { settings: migrated }),
    });
  } catch {
    // The settings still load: the move is tried again on the next page.
  }

  return migrated;
};
