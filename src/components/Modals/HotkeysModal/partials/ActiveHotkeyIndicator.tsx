import { useEffect, useState } from "react";

import { isBrowserShortcut } from "@/src/hooks/isBrowserShortcut";
import { useEggStore } from "@/src/hooks/stores/useEggStore";
import { isEditableElement } from "@/src/hooks/useKeyPress";
import { hotkeyDescriptions, hotkeys } from "@/src/services/hotkeys/hotkeys";
import { Hotkeys } from "@/src/services/hotkeys/types";
import { cn } from "@/src/utils";

import Kbd from "../../../ui/Kbd";

export const ActiveHotkeyIndicator = () => {
  const [pressedKey, setPressedKey] = useState<Hotkeys | null>(null);
  const [animationKey, setAnimationKey] = useState(0);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (isEditableElement(event.target)) {
        return;
      }

      // The arrows don't do anything while an easter egg has the photo.
      if (
        useEggStore.getState().activeEgg &&
        (event.key === hotkeys.left || event.key === hotkeys.right)
      ) {
        return;
      }

      // The developer tools only exist in dev builds.
      if (event.key === hotkeys.d && import.meta.env.VITE_IS_DEV !== "true") {
        return;
      }

      // Undo is ⌘Z or Ctrl+Z, and redo with Shift too: Z alone does nothing.
      const key =
        event.key.toLowerCase() === hotkeys.undo
          ? event.shiftKey
            ? hotkeys.redo
            : hotkeys.undo
          : event.key;

      const isUndo = key === hotkeys.undo || key === hotkeys.redo;

      if (isUndo !== isBrowserShortcut(event)) {
        return;
      }

      if (Object.values(hotkeys).includes(key as Hotkeys)) {
        setPressedKey(key as Hotkeys);
        setAnimationKey((key) => key + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!pressedKey) {
      return;
    }

    const timeout = setTimeout(() => {
      setPressedKey(null);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [pressedKey, animationKey]);

  return (
    <div
      key={animationKey}
      className={cn(
        // Above the background's content layer (z-10), which holds the bottom gradient.
        "fixed right-6 bottom-6 z-20 animate-hotkey",
        !pressedKey && "pointer-events-none",
      )}
    >
      {pressedKey && (
        <Kbd size="lg" hint={false}>
          {hotkeyDescriptions[pressedKey].keyDisplay}
        </Kbd>
      )}
    </div>
  );
};
