/* eslint-disable no-console */
import { useCallback, useEffect } from "react";

import { isBrowserShortcut } from "./isBrowserShortcut";
import { Hotkeys } from "../services/hotkeys/types";

const DEBUG_ENABLED = false;

export const isEditableElement = (element: EventTarget | null): boolean => {
  if (!(element instanceof HTMLElement)) {
    return false;
  }

  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement ||
    element.isContentEditable
  );
};

/** Calls back on the key, or on any of the keys when there are several for the same thing. */
const useKeyPress = (
  targetKey: Hotkeys | Hotkeys[],
  callback: (event: KeyboardEvent) => void,
) => {
  const handleKeyPress = useCallback(
    (event: KeyboardEvent) => {
      if (DEBUG_ENABLED) {
        console.info(event);
      }

      if (isEditableElement(event.target) || isBrowserShortcut(event)) {
        return;
      }

      const keys: string[] = Array.isArray(targetKey) ? targetKey : [targetKey];

      if (keys.includes(event.key)) {
        callback(event);
      }
    },
    [targetKey, callback],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyPress);

    return () => {
      window.removeEventListener("keydown", handleKeyPress);
    };
  }, [handleKeyPress]);
};

export default useKeyPress;
