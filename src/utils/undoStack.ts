/**
 * Reverses a change. Resolves with how to reverse that in turn, or false when
 * it changed nothing: not when it changed since.
 */
export type Revert = () => Promise<Revert | false> | Revert | false;

export type UndoEntry = {
  id: string;
  label: string;
  revert: Revert;
};

type Side = "undo" | "redo";

const LIMIT = 20;

/** The changes that can be undone and redone, newest last. Each one only once. */
export const createUndoStack = () => {
  const entries: Record<Side, UndoEntry[]> = { undo: [], redo: [] };

  const put = (side: Side, entry: UndoEntry) => {
    entries[side] = [...entries[side], entry].slice(-LIMIT);
  };

  return {
    /** A new change: what was undone before can't be redone any more. */
    push: (entry: UndoEntry) => {
      put("undo", entry);
      entries.redo = [];
    },
    /** An undone change, to redo, or a redone one, to undo again. */
    put,
    /** Takes out the entry with this id, or else the newest. */
    take: (side: Side, id?: string) => {
      const entry = id
        ? entries[side].find((item) => item.id === id)
        : entries[side].at(-1);

      entries[side] = entries[side].filter((item) => item !== entry);

      return entry;
    },
  };
};
