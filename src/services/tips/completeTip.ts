import { storage } from "webextension-polyfill";
import { create } from "zustand";

import { SettingChange } from "../settings/revertSettings";

/** Every tip, by the id it's saved under. Keep an id when its text changes. */
export type TipId =
  | "searchBookmarks"
  | "toggleSidebar"
  | "browsePhotos"
  | "backgrounds"
  | "lookAndFeel"
  | "hotkeys"
  | "undo"
  | "sortCommands"
  | "searchKeys"
  | "dragShortlinks"
  | "customIcons"
  | "rightClick"
  | "forecast"
  | "locations"
  | "calendar"
  | "ownPhotos"
  | "themes"
  | "hideCards"
  | "searchPreferences"
  | "viewTips"
  | "dizzyLogo"
  | "preferences"
  | "photoChange"
  | "switchLocation"
  | "holidayEgg";

const COMPLETED_KEY = "tipsCompleted";

/** The tips done in this tab, for the one showing to celebrate. */
export const useCompletedTips = create<{ completed: TipId[] }>(() => ({
  completed: [],
}));

export const getCompletedTips = async () =>
  ((await storage.local.get(COMPLETED_KEY))[COMPLETED_KEY] as
    TipId[] | undefined) ?? [];

/** Writes wait for the one before, so tips done at once don't overwrite each other. */
let saving = Promise.resolve();

/**
 * Someone did what a tip teaches: it's never shown again. Cheap to call on
 * every key press or right-click, as it's saved once per tab at most.
 */
export const completeTip = (id: TipId) => {
  if (useCompletedTips.getState().completed.includes(id)) {
    return;
  }

  useCompletedTips.setState(({ completed }) => ({
    completed: [...completed, id],
  }));

  saving = saving
    .then(getCompletedTips)
    .then((saved) =>
      saved.includes(id)
        ? undefined
        : storage.local.set({ [COMPLETED_KEY]: [...saved, id] }),
    )
    .catch(() => {});
};

/** Not cards: the notifications' own switches. */
const NOT_CARDS = ["showUpdates", "showTips"];

/** The tips a change of settings carries out: a dark theme, a card turned off. */
export const tipsDoneBy = (changes: SettingChange[]) =>
  changes.flatMap(({ group, key, to }): TipId[] => {
    if (group === "backgrounds" && key === "photoChange") {
      return ["photoChange"];
    }

    if (
      group === "appearance" &&
      ((key === "theme" && to === "dark") ||
        (key === "accent" && to === "rainbow"))
    ) {
      return ["themes"];
    }

    const isCardOff =
      (group === "sidebar" || group === "homescreen") &&
      key.startsWith("show") &&
      !NOT_CARDS.includes(key) &&
      to === false;

    return isCardOff ? ["hideCards"] : [];
  });
