import { CSSProperties, useEffect } from "react";
import { Toaster as Sonner } from "sonner";

import { isEditableElement } from "@/src/hooks/useKeyPress";

import { undoLatest } from "./toast";

/** ⌘Z, or Ctrl+Z, undoes the newest change. Fields keep their own undo. */
const useUndoHotkey = () => {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const isUndo =
        (event.metaKey || event.ctrlKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === "z";

      if (!isUndo || isEditableElement(event.target)) {
        return;
      }

      event.preventDefault();
      void undoLatest();
    };

    window.addEventListener("keydown", onKeyDown);

    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
};

/** Toasts in the bottom right corner, above the preferences button. */
const Toaster = () => {
  useUndoHotkey();

  // The toasts are our own cards: Sonner only stacks and animates them.
  return (
    <Sonner
      position="bottom-right"
      offset={{ bottom: 72, right: 16 }}
      visibleToasts={3}
      // All as wide, and for the cards to tell when they're stacked behind the front one.
      toastOptions={{ className: "group/toast w-(--width)" }}
      style={{ fontFamily: "inherit", "--width": "320px" } as CSSProperties}
    />
  );
};

export default Toaster;
