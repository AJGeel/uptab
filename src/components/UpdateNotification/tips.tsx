import { ReactNode } from "react";

import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import { useOpenBookmarkSearch } from "@/src/hooks/useOpenBookmarkSearch";
import { hotkeyDescriptions, hotkeys } from "@/src/services/hotkeys/hotkeys";
import { Hotkeys } from "@/src/services/hotkeys/types";
import { Settings } from "@/src/services/settings/types";
import { TipId } from "@/src/services/tips/completeTip";

import Button, { buttonVariants } from "../ui/Button";
import Kbd from "../ui/Kbd";

export type TipContext = {
  settings: Settings;
  isCalendarConnected: boolean;
};

export type Tip = {
  /** Saved when it's shown and when it's done: keep it the same when the text changes. */
  id: TipId;
  content: ReactNode;
  /** Left out while it doesn't apply, like a tip about a hidden card. */
  when?: (context: TipContext) => boolean;
  /** Never offered in the notifications: it's found, not told. It still counts. */
  isSecret?: boolean;
};

/** A key from the hotkeys list, as it's shown on this computer. */
const Key = ({ hotkey }: { hotkey: Hotkeys }) => (
  <Kbd hint={false}>{hotkeyDescriptions[hotkey].keyDisplay}</Kbd>
);

/** A link in a tip, to where it's about. */
const TipLink = ({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) => (
  <Button variant={buttonVariants.inline} label={label} onClick={onClick} />
);

const modals = () => useModalStore.getState();

/** To the bookmark search in the sidebar, out of any window it's in. */
const SearchLink = ({ label }: { label: string }) => {
  const openBookmarkSearch = useOpenBookmarkSearch();

  return (
    <TipLink
      label={label}
      onClick={() => {
        modals().setActiveModal(null);
        openBookmarkSearch();
      }}
    />
  );
};

const hasBookmarks = ({ settings }: TipContext) =>
  settings.sidebar.showBookmarks;

const hasWeather = ({ settings }: TipContext) =>
  settings.homescreen.showInfoWidget || settings.sidebar.showInfoWidget;

/** In the order they're shown, one at a time. */
export const tips: Tip[] = [
  {
    id: "searchBookmarks",
    content: (
      <>
        Press <Key hotkey={hotkeys.slash} /> to search your bookmarks from
        anywhere.
      </>
    ),
    when: hasBookmarks,
  },
  {
    id: "toggleSidebar",
    content: (
      <>
        Press <Key hotkey={hotkeys.backslash} /> to open or close the sidebar.
      </>
    ),
  },
  {
    id: "browsePhotos",
    content: (
      <>
        Use <Key hotkey={hotkeys.left} /> and <Key hotkey={hotkeys.right} /> to
        flip through photos.
      </>
    ),
  },
  {
    id: "backgrounds",
    content: (
      <>
        Press <Key hotkey={hotkeys.b} /> to pick background themes.
      </>
    ),
  },
  {
    id: "lookAndFeel",
    content: (
      <>
        Press <Key hotkey={hotkeys.l} /> to change theme and accent colour.
      </>
    ),
  },
  {
    id: "hotkeys",
    content: (
      <>
        Press <Key hotkey={hotkeys.questionMark} /> to see every keyboard
        shortcut.
      </>
    ),
  },
  {
    id: "viewTips",
    content: (
      <>
        See which tips you&apos;ve unlocked under{" "}
        <TipLink
          label="Tips & tricks in preferences"
          onClick={() => modals().openSettingsSection("tips")}
        />
        .
      </>
    ),
  },
  {
    id: "undo",
    content: (
      <>
        Changed something by accident? Press <Key hotkey={hotkeys.undo} /> to
        undo it.
      </>
    ),
  },
  {
    id: "sortCommands",
    content: (
      <>
        Type <Kbd hint={false}>:</Kbd> in{" "}
        <SearchLink label="the bookmark search" /> for sort commands, like{" "}
        <Kbd hint={false}>:r</Kbd> for recently visited.
      </>
    ),
    when: hasBookmarks,
  },
  {
    id: "searchKeys",
    content: (
      <>
        Pick a bookmark from <SearchLink label="the search" /> with{" "}
        <Kbd hint={false}>↑</Kbd> <Kbd hint={false}>↓</Kbd> and{" "}
        <Kbd hint={false}>Enter</Kbd>.
      </>
    ),
    when: hasBookmarks,
  },
  {
    id: "dragShortlinks",
    content: "Drag your shortlinks to put them in your own order.",
    when: ({ settings }) => settings.sidebar.showShortlinks,
  },
  {
    id: "customIcons",
    content:
      "Right-click a bookmark or shortlink and edit it to give it its own icon or emoji.",
    when: ({ settings }) =>
      settings.sidebar.showBookmarks || settings.sidebar.showShortlinks,
  },
  {
    id: "rightClick",
    content:
      "Right-click almost anything, like the photo, your bookmarks or the forecast, for quick actions.",
  },
  {
    id: "forecast",
    content: (
      <>
        Click{" "}
        <TipLink
          label="the weather"
          onClick={() => modals().openModal(Modals.weather_forecast)}
        />{" "}
        for a forecast, and hover a day to focus on it.
      </>
    ),
    when: hasWeather,
  },
  {
    id: "locations",
    content: (
      <>
        Want the weather somewhere else? Add more places under{" "}
        <TipLink
          label="Location in preferences"
          onClick={() => modals().openSettingsSection("location", "citySearch")}
        />
        .
      </>
    ),
    when: hasWeather,
  },
  {
    id: "calendar",
    content: (
      <>
        <TipLink
          label="Connect your calendar"
          onClick={() => modals().openSettingsSection("calendar", "calendar")}
        />{" "}
        to see your next meeting under the date, with a Join button.
      </>
    ),
    when: ({ isCalendarConnected }) => !isCalendarConnected,
  },
  {
    id: "ownPhotos",
    content: (
      <>
        Use your own photos as backgrounds: add them in{" "}
        <TipLink
          label="Backgrounds"
          onClick={() => modals().openModal(Modals.backgrounds)}
        />
        .
      </>
    ),
  },
  {
    id: "themes",
    content: (
      <>
        Try the{" "}
        <TipLink
          label="dark theme, or the rainbow accent colour"
          onClick={() => modals().openSettingsSection("appearance")}
        />{" "}
        🌈
      </>
    ),
    when: ({ settings }) =>
      settings.appearance.theme !== "dark" &&
      settings.appearance.accent !== "rainbow",
  },
  {
    id: "hideCards",
    content: (
      <>
        Hide what you don&apos;t use: every card can be turned off under{" "}
        <TipLink
          label="Sidebar"
          onClick={() => modals().openSettingsSection("sidebar")}
        />{" "}
        and{" "}
        <TipLink
          label="Homescreen"
          onClick={() => modals().openSettingsSection("homescreen")}
        />{" "}
        in preferences.
      </>
    ),
  },
  {
    id: "searchPreferences",
    content: (
      <>
        Looking for a setting? Search for it at the top of{" "}
        <TipLink
          label="preferences"
          onClick={() => modals().openSettingsSection("general")}
        />
        .
      </>
    ),
  },
  {
    id: "dizzyLogo",
    content: (
      <>
        Secret: you clicked the UpTab logo in{" "}
        <TipLink
          label="About UpTab"
          onClick={() => modals().openSettingsSection("general")}
        />{" "}
        until it got dizzy. Poor thing 😵‍💫
      </>
    ),
    isSecret: true,
  },
];
