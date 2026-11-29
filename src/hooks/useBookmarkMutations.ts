import { useMutation, useQueryClient } from "@tanstack/react-query";
import { bookmarks } from "webextension-polyfill";

import type { BookmarkChanges } from "@/src/components/Bookmarks/partials/EditBookmarkModal";
import { toastUndoable } from "@/src/components/ui/toast";
import {
  getBookmarkIcons,
  setBookmarkIcon,
} from "@/src/services/bookmarks/bookmarkIcons";
import { addRecentIcon } from "@/src/services/recentIcons";
import { completeTip } from "@/src/services/tips/completeTip";

import { BOOKMARK_ICONS_QUERY_KEY } from "./queries/useBookmarkIcons";
import { BOOKMARKS_QUERY_KEY } from "./queries/useBookmarks";
import { RECENT_ICONS_QUERY_KEY } from "./queries/useRecentIcons";

export const useBookmarkMutations = (onEdited: () => void) => {
  const queryClient = useQueryClient();

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: BOOKMARKS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: BOOKMARK_ICONS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: RECENT_ICONS_QUERY_KEY });
  };

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      // Read first: once removed, its place and icon are gone.
      const [node] = await bookmarks.get(id);
      const icon = (await getBookmarkIcons())[id] ?? "";

      await bookmarks.remove(id);
      await setBookmarkIcon(id, "");

      return { node, icon };
    },
    onSuccess: ({ node, icon }) => {
      refresh();
      toastUndoable("Bookmark deleted", async () => {
        // Back in its folder and place, under a new id.
        const restored = await bookmarks.create({
          parentId: node.parentId,
          index: node.index,
          title: node.title,
          url: node.url,
        });

        await setBookmarkIcon(restored.id, icon);
        refresh();

        return true;
      });
    },
  });

  const editMutation = useMutation({
    mutationFn: async ({
      id,
      icon,
      ...changes
    }: BookmarkChanges & { id: string }) => {
      const [before] = await bookmarks.get(id);
      const iconBefore = (await getBookmarkIcons())[id] ?? "";

      // As the browser stored it, which can differ: it tidies up addresses.
      const after = await bookmarks.update(id, changes);
      await setBookmarkIcon(id, icon);
      await addRecentIcon(icon);

      if (icon && icon !== iconBefore) {
        completeTip("customIcons");
      }

      return { id, before, after, iconBefore, icon };
    },
    onSuccess: ({ id, before, after, iconBefore, icon }) => {
      refresh();
      onEdited();
      toastUndoable("Bookmark updated", async () => {
        const [now] = await bookmarks.get(id);
        const icons = await getBookmarkIcons();
        // Only what's still as this edit left it.
        const isTextSame = now.title === after.title && now.url === after.url;
        const isIconSame = (icons[id] ?? "") === icon;

        if (isTextSame) {
          await bookmarks.update(id, { title: before.title, url: before.url });
        }

        if (isIconSame) {
          await setBookmarkIcon(id, iconBefore);
        }

        refresh();

        return isTextSame || isIconSame;
      });
    },
  });

  return { deleteMutation, editMutation };
};
