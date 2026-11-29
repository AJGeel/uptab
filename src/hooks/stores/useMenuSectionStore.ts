import { storage } from "webextension-polyfill";
import { create } from "zustand";

const STORAGE_KEY = "contextMenu.collapsed";

type State = {
  /** Right-click menu sections someone folded or unfolded, by name. */
  collapsed: Record<string, boolean>;
  setCollapsed: (section: string, isCollapsed: boolean) => void;
};

export const useMenuSectionStore = create<State>()((set, get) => ({
  collapsed: {},
  setCollapsed: (section, isCollapsed) => {
    const next = { ...get().collapsed, [section]: isCollapsed };

    set({ collapsed: next });
    void storage.local.set({ [STORAGE_KEY]: next });
  },
}));

// Read as the page loads, so a menu opens with its sections as they were left.
void storage.local
  .get(STORAGE_KEY)
  .then((result) => {
    const saved = result[STORAGE_KEY];

    if (saved && typeof saved === "object" && !Array.isArray(saved)) {
      useMenuSectionStore.setState({
        collapsed: saved as Record<string, boolean>,
      });
    }
  })
  .catch(() => {});
