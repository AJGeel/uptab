import {
  ArrowClockwiseIcon,
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BugIcon,
  GearSixIcon,
  Icon,
  ImagesIcon,
  KeyboardIcon,
  MagnifyingGlassIcon,
  PaletteIcon,
  SidebarSimpleIcon,
} from "@phosphor-icons/react";

import { Modals, SettingsSection } from "@/src/hooks/stores/useModalStore";
import { hotkeyDescriptions, hotkeys } from "@/src/services/hotkeys/hotkeys";
import { Hotkeys } from "@/src/services/hotkeys/types";

export type Shortcut = {
  /** More than one: any of them does it. */
  keys: Hotkeys[];
  label: string;
  /** Other words to find it by. */
  keywords: string[];
  icon: Icon;
  /** A window, or a section of the preferences, that closes back to this list. */
  opens?: { modal: Modals } | { section: SettingsSection };
  /** It only works on the page itself, so the list closes first. */
  closesList?: true;
  /** It opens this very list: running it from here is a joke instead. */
  isThisList?: true;
  /** Pressed with ⌘ or Ctrl. */
  withModifier?: true;
  /** Pressed with Shift too. */
  withShift?: true;
};

type Group = { title: string; shortcuts: Shortcut[] };

/** What's said when this list is run from this list, and how many times it was. */
export type Joke = { message: string; count: number };

const groups: Group[] = [
  {
    title: "Photos",
    shortcuts: [
      {
        keys: [hotkeys.left],
        label: "Previous photo",
        keywords: ["back", "background", "browse"],
        icon: ArrowLeftIcon,
      },
      {
        keys: [hotkeys.right],
        label: "Next photo",
        keywords: ["forward", "background", "browse"],
        icon: ArrowRightIcon,
      },
      {
        keys: [hotkeys.b],
        label: "Choose backgrounds",
        keywords: ["photos", "themes", "picker"],
        icon: ImagesIcon,
        opens: { modal: Modals.backgrounds },
      },
    ],
  },
  {
    title: "Open",
    shortcuts: [
      {
        keys: [hotkeys.backslash],
        label: "Sidebar",
        keywords: ["toggle", "bookmarks", "shortlinks"],
        icon: SidebarSimpleIcon,
      },
      {
        keys: [hotkeys.slash],
        label: "Search bookmarks",
        keywords: ["find", "web"],
        icon: MagnifyingGlassIcon,
        closesList: true,
      },
      {
        keys: [hotkeys.p, hotkeys.m],
        label: "Preferences",
        keywords: ["settings", "menu", "options"],
        icon: GearSixIcon,
        opens: { modal: Modals.settings },
      },
      {
        keys: [hotkeys.l],
        label: "Look & feel",
        keywords: ["theme", "dark", "accent", "colour", "appearance"],
        icon: PaletteIcon,
        opens: { section: "appearance" },
      },
      {
        keys: [hotkeys.questionMark],
        label: "These shortcuts",
        keywords: ["hotkeys", "keyboard", "help"],
        icon: KeyboardIcon,
        isThisList: true,
      },
      // The developer tools only exist in dev builds.
      ...(import.meta.env.VITE_IS_DEV === "true"
        ? [
            {
              keys: [hotkeys.d],
              label: "Developer tools",
              keywords: ["dev", "debug"],
              icon: BugIcon,
              opens: { section: "dev" as const },
            },
          ]
        : []),
    ],
  },
  {
    title: "Changes",
    shortcuts: [
      {
        keys: [hotkeys.undo],
        label: "Undo",
        keywords: ["revert", "back", "mistake", "oops"],
        icon: ArrowCounterClockwiseIcon,
        withModifier: true,
      },
      {
        keys: [hotkeys.redo],
        label: "Redo",
        keywords: ["again", "forward"],
        icon: ArrowClockwiseIcon,
        withModifier: true,
        withShift: true,
      },
    ],
  },
];

/** The groups, with only the shortcuts that match what's typed. */
export const filterShortcuts = (query: string) => {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (shortcut: Shortcut, group: Group) => {
    const text = [
      shortcut.label,
      group.title,
      ...shortcut.keywords,
      ...shortcut.keys.map((key) => hotkeyDescriptions[key].keyDisplay),
    ]
      .join(" ")
      .toLowerCase();

    return words.every((word) => text.includes(word));
  };

  return groups
    .map((group) => ({
      ...group,
      shortcuts: group.shortcuts.filter((shortcut) => matches(shortcut, group)),
    }))
    .filter((group) => group.shortcuts.length > 0);
};
