import { Icon, IconWeight } from "@phosphor-icons/react";
import { ComponentType, ReactNode } from "react";

import { SettingsSection } from "@/src/hooks/stores/useModalStore";
import { Hotkeys } from "@/src/services/hotkeys/types";
import { Settings } from "@/src/services/settings/types";

export type Section = {
  id: SettingsSection;
  label: string;
  icon: ComponentType<{ weight?: IconWeight; className?: string }>;
  /** Back to this section's defaults. Left out when that would throw away the user's own data. */
  reset?: (settings: Settings) => Settings;
};

type Base = {
  id: string;
  section: SettingsSection;
  /** A heading inside the section, over the entries that share it. Keep them together. */
  group?: string;
  title: string;
  /** Shorter, for toasts, when the title is long or unclear outside its section. */
  toastTitle?: string;
  description: string;
  /** Other words people may search for. */
  keywords: string[];
  icon: Icon;
  /** A key that does the same from anywhere, shown next to the title. */
  hotkey?: Hotkeys;
  /** Only shown while a calendar is connected, or while none is: otherwise it has nothing to change. */
  visibleWhen?: "connected" | "disconnected";
  /** Greyed out and untouchable while the setting it depends on is off. */
  isDisabled?: (settings: Settings) => boolean;
};

/** How an entry reads its value from the settings, and writes a new one. */
export type Control<T> = {
  get: (settings: Settings) => T;
  set: (settings: Settings, value: T) => Settings;
};

export type SwitchEntry = Base & {
  kind: "switch";
  /**
   * Called straight from the click, before the change. Resolves with whether
   * to go ahead: for asking the browser for a permission first.
   */
  confirmChange?: (to: boolean) => Promise<boolean>;
} & Control<boolean>;

export type SegmentedEntry = Base & {
  kind: "segmented";
  options: { value: string; label: string; icon?: ReactNode }[];
} & Control<string>;

export type SwatchesEntry = Base & {
  kind: "swatches";
  options: {
    value: string;
    label: string;
    color: string;
    checkColor?: string;
    icon?: Icon;
  }[];
} & Control<string>;

/** Has its own contents, which the modal knows how to render. */
export type CustomEntry = Base & {
  kind: "custom";
  content:
    | "about"
    | "backgrounds"
    | "calendarConnection"
    /** One of the developer tools, told apart by its id. */
    | "dev"
    | "devEggs"
    | "devTips"
    | "localPhotos"
    | "location"
    | "searchEngine"
    | "tips";
};

export type SettingEntry =
  SwitchEntry | SegmentedEntry | SwatchesEntry | CustomEntry;

type Group =
  | "sidebar"
  | "homescreen"
  | "units"
  | "dateTime"
  | "calendar"
  | "forecast"
  | "appearance"
  | "backgrounds"
  | "privacy"
  | "search";

/** One value inside one of the settings groups. */
export const field = <G extends Group, K extends keyof Settings[G]>(
  group: G,
  key: K,
): Control<Settings[G][K]> => ({
  get: (settings) => settings[group][key],
  set: (settings, value) => ({
    ...settings,
    [group]: { ...settings[group], [key]: value },
  }),
});

/** For choices that are strings in the control, whatever they are in the settings. */
export const asString = <T>(
  control: Control<T>,
  parse: (value: string) => T,
): Control<string> => ({
  get: (settings) => String(control.get(settings)),
  set: (settings, value) => control.set(settings, parse(value)),
});

/** What a setting is called in a toast. */
export const toastTitleOf = (entry: { title: string; toastTitle?: string }) =>
  entry.toastTitle ?? entry.title;

/** What a choice was changed to, for the toast: "Theme: Dark". */
export const optionLabel = (
  entry: {
    title: string;
    toastTitle?: string;
    options: { value: string; label: string }[];
  },
  value: string,
) =>
  `${toastTitleOf(entry)}: ${entry.options.find((option) => option.value === value)?.label ?? value}`;
