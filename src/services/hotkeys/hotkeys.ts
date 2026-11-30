import { HotkeyDescription, Hotkeys } from "./types";

export const hotkeys = {
  slash: "/",
  p: "p",
  /** The same as P: for "menu". */
  m: "m",
  backslash: "\\",
  questionMark: "?",
  left: "ArrowLeft",
  right: "ArrowRight",
  b: "b",
  l: "l",
  /** With ⌘ or Ctrl. */
  undo: "z",
  /** With ⌘ or Ctrl, and Shift. */
  redo: "Z",
  /** Development builds only. */
  d: "d",
} as const;

export const hotkeyDescriptions: Record<Hotkeys, HotkeyDescription> = {
  [hotkeys.slash]: {
    keyDisplay: "/",
    description: "Search your bookmarks",
  },
  [hotkeys.p]: {
    keyDisplay: "P",
    description: "View/hide your preferences",
  },
  [hotkeys.m]: {
    keyDisplay: "M",
    description: "View/hide your preferences",
  },
  [hotkeys.backslash]: {
    keyDisplay: "\\",
    description: "Toggle sidebar visibility",
  },
  [hotkeys.questionMark]: {
    keyDisplay: "?",
    description: "View/hide the keyboard shortcuts",
  },
  [hotkeys.left]: {
    keyDisplay: "←",
    description: "Previous background",
  },
  [hotkeys.right]: {
    keyDisplay: "→",
    description: "Next background",
  },
  [hotkeys.b]: {
    keyDisplay: "B",
    description: "Choose backgrounds",
  },
  [hotkeys.l]: {
    keyDisplay: "L",
    description: "Open look & feel",
  },
  [hotkeys.undo]: {
    keyDisplay: /Mac/.test(navigator.platform) ? "⌘Z" : "Ctrl+Z",
    description: "Undo the last change",
  },
  [hotkeys.redo]: {
    keyDisplay: /Mac/.test(navigator.platform) ? "⌘⇧Z" : "Ctrl+Shift+Z",
    description: "Redo the last undone change",
  },
  [hotkeys.d]: {
    keyDisplay: "D",
    description: "Open the developer tools (dev builds)",
  },
};
