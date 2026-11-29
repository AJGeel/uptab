import { isDeepEqual } from "@/src/utils/isDeepEqual";

import { Settings } from "./types";

/** One value that changed, inside one of the settings groups. */
export type SettingChange = {
  group: keyof Settings;
  key: string;
  from: unknown;
  to: unknown;
};

const groupOf = (settings: Settings, group: keyof Settings) =>
  settings[group] as Record<string, unknown>;

/** The values that differ between two versions of the settings. */
export const diffSettings = (
  before: Settings,
  after: Settings,
): SettingChange[] =>
  (Object.keys(after) as (keyof Settings)[]).flatMap((group) => {
    const from = groupOf(before, group) ?? {};
    const to = groupOf(after, group);

    return Object.keys(to)
      .filter((key) => !isDeepEqual(from[key], to[key]))
      .map((key) => ({ group, key, from: from[key], to: to[key] }));
  });

/**
 * Puts changed values back on the current settings. Only the ones that are
 * still as the change left them: anything changed since stays.
 */
export const revertSettings = (
  current: Settings,
  changes: SettingChange[],
): Settings =>
  changes.reduce((settings, { group, key, from, to }) => {
    const values = groupOf(settings, group);

    return isDeepEqual(values[key], to)
      ? { ...settings, [group]: { ...values, [key]: from } }
      : settings;
  }, current);
