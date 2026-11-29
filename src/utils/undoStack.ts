export type UndoEntry = {
  id: string;
  label: string;
  /** Resolves with whether it changed anything: not when it changed since. */
  undo: () => Promise<boolean> | boolean;
};

const LIMIT = 20;

/** The changes that can be undone, newest last. Each one only once. */
export const createUndoStack = () => {
  let entries: UndoEntry[] = [];

  return {
    push: (entry: UndoEntry) => {
      entries = [...entries, entry].slice(-LIMIT);
    },
    /** Takes out the entry with this id, or else the newest. */
    take: (id?: string) => {
      const entry = id
        ? entries.find((item) => item.id === id)
        : entries.at(-1);

      entries = entries.filter((item) => item !== entry);

      return entry;
    },
  };
};
