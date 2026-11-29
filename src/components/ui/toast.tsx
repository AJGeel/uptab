import { useModalStore } from "@/src/hooks/stores/useModalStore";
import { completeTip } from "@/src/services/tips/completeTip";
import { createUndoStack } from "@/src/utils/undoStack";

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

const runUndo = async (id?: string) => {
  const entry = undoStack.take(id);

  if (!entry) {
    toast("Nothing to undo");

    return;
  }

  // In place of its toast, when that's still there, without the button.
  const say = (title: string) => show(title, { id: entry.id });

  try {
    const isUndone = await entry.undo();

    // Without an id, it's the key: what the tip teaches.
    if (isUndone && !id) {
      completeTip("undo");
    }

    await say(
      isUndone ? `Undone: ${entry.label}` : `Can't undo: it changed since`,
    );
  } catch {
    await say("Couldn't undo");
  }
};

/**
 * A message with an Undo button. ⌘Z or Ctrl+Z undoes it too, also after the
 * toast is gone: the newest change first.
 */
export const toastUndoable = (
  title: string,
  /** Resolves with whether it changed anything. */
  undo: () => Promise<boolean> | boolean,
) => {
  const id = crypto.randomUUID();

  undoStack.push({ id, label: title, undo });

  // A modal shows the change already: no toast, though ⌘Z still works.
  if (useModalStore.getState().activeModal) {
    return;
  }

  void show(title, { id, onUndo: () => void runUndo(id) });
};

export const undoLatest = () => runUndo();
