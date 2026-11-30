import { BOOKMARK_SEARCH_ID } from "@/src/components/Bookmarks/partials/SearchBookmarks";

import { useSettings } from "./useSettings";

/** Opens the sidebar on the bookmark search: for / and for links, like in a tip. */
export const useOpenBookmarkSearch = () => {
  const { data: settings, setSidebarOpen } = useSettings();

  return () => {
    const focusSearch = () =>
      document.getElementById(BOOKMARK_SEARCH_ID)?.focus();

    // Already open: focus now, so what's typed right after the slash isn't lost.
    if (settings?.sidebar.isOpen) {
      focusSearch();
      return;
    }

    void setSidebarOpen(true);
    // A closed sidebar can only take focus once it's open and no longer inert.
    setTimeout(focusSearch, 50);
  };
};
