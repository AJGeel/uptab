import { useModalStore } from "@/src/hooks/stores/useModalStore";
import { completeTip } from "@/src/services/tips/completeTip";
import { createUndoStack, Revert } from "@/src/utils/undoStack";

const undoStack = createUndoStack();

type ShowOptions = {
  /** The same id again changes that toast, when it's still there. */
  id?: string;
  onUndo?: () => void;
};

// Sonner and the card load with the first toast, not with the page.
const show = async (title: string, { id, onUndo }: ShowOptions = {}) => {
  const [{ toast: sonner }, { default: ToastCard }] = await Promise.all([
    import("sonner"),
    import("./ToastCard"),
  ]);

  sonner.custom(
    (toastId) => (
      <ToastCard
        title={title}
        onUndo={onUndo}
        onClose={() => sonner.dismiss(toastId)}
      />
    ),
    { id },
  );
};

/** A short message in the corner. */
export const toast = (title: string) => {
  void show(title);
};

const run = async (side: "undo" | "redo", id?: string) => {
  const entry = undoStack.take(side, id);

  if (!entry) {
    toast(`Nothing to ${side}`);

    return;
  }

  // In place of its toast, when that's still there, without the button.
  const say = (title: string) => show(title, { id: entry.id });

  try {
    const reverse = await entry.revert();

    if (!reverse) {
      await say(`Can't ${side}: it changed since`);

      return;
    }

    // Undone, it can be redone, and the other way around.
    undoStack.put(side === "undo" ? "redo" : "undo", {
      ...entry,
      revert: reverse,
    });

    // Undone without an id, it's the key: what the tip teaches.
    if (side === "undo" && !id) {
      completeTip("undo");
    }

    await say(`${side === "undo" ? "Undone" : "Redone"}: ${entry.label}`);
  } catch {
    await say(`Couldn't ${side}`);
  }
};

/**
 * A message with an Undo button. ⌘Z or Ctrl+Z undoes it too, also after the
 * toast is gone: the newest change first. ⌘⇧Z or Ctrl+Shift+Z redoes it.
 */
export const toastUndoable = (title: string, undo: Revert) => {
  const id = crypto.randomUUID();

  undoStack.push({ id, label: title, revert: undo });

  // A modal shows the change already: no toast, though ⌘Z still works.
  if (useModalStore.getState().activeModal) {
    return;
  }

  void show(title, { id, onUndo: () => void run("undo", id) });
};

export const undoLatest = () => run("undo");

export const redoLatest = () => run("redo");
