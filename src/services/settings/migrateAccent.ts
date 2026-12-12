import { storage } from "webextension-polyfill";

import { Settings } from "./types";

/** Set once the accent has been moved over, so a later pick of Blue stays. */
const MIGRATED_KEY = "photoAccentMigrated";

/**
 * Moves everyone on Blue, the old default, or Rainbow, which is gone, to the
 * photo accent, the new default. Once: Blue picked after it stays Blue.
 */
export const migrateAccent = async (
  saved: Partial<Settings> | undefined,
): Promise<Partial<Settings> | undefined> => {
  const { [MIGRATED_KEY]: isMigrated } = await storage.local.get(MIGRATED_KEY);

  if (isMigrated) {
    return saved;
  }

  // Rainbow isn't an accent any more, so it's not in the type.
  const accent: string | undefined = saved?.appearance?.accent;
  const migrated =
    saved?.appearance && (accent === "sky" || accent === "rainbow")
      ? {
          ...saved,
          appearance: { ...saved.appearance, accent: "photo" as const },
        }
      : saved;

  await storage.local.set({
    [MIGRATED_KEY]: true,
    ...(migrated !== saved && { settings: migrated }),
  });

  return migrated;
};
