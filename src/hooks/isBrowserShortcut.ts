/**
 * Whether a key is pressed with ⌘ or Ctrl, as in ⌘L for the address bar: the
 * browser's, not one of ours. AltGr, which types \ on some layouts, reports
 * Ctrl too, so it doesn't count. Shift and Alt (Option) type characters: ? on
 * most layouts, \ on a German Mac.
 */
export const isBrowserShortcut = (event: KeyboardEvent) =>
  event.metaKey || (event.ctrlKey && !event.getModifierState("AltGraph"));
