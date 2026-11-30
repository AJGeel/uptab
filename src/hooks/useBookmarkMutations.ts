import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Bookmarks, bookmarks } from "webextension-polyfill";

import type { BookmarkChanges } from "@/src/components/Bookmarks/partials/EditBookmarkModal";
import { toastUndoable } from "@/src/components/ui/toast";
import {
  getBookmarkIcons,
  setBookmarkIcon,
} from "@/src/services/bookmarks/bookmarkIcons";
import { addRecentIcon } from "@/src/services/recentIcons";
import { completeTip } from "@/src/services/tips/completeTip";
import { Revert } from "@/src/utils/undoStack";

import { BOOKMARK_ICONS_QUERY_KEY } from "./queries/useBookmarkIcons";
import { BOOKMARKS_QUERY_KEY } from "./queries/useBookmarks";
import { RECENT_ICONS_QUERY_KEY } from "./queries/useRecentIcons";

type BookmarkText = { title: string; url?: string };

/** What an edit changed, either part left out when it can't be reverted. */
type BookmarkEdit = {
  text?: { from: BookmarkText; to: BookmarkText };
  icon?: { from: string; to: string };
};

export const useBookmarkMutations = (onEdited: () => void) => {
  const queryClient = useQueryClient();

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: BOOKMARKS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: BOOKMARK_ICONS_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: RECENT_ICONS_QUERY_KEY });
  };

  /** Removes a bookmark and its icon, and says how to put them back. */
  const remove = async (id: string) => {
    // Read first: once removed, its place and icon are gone.
    const [node] = await bookmarks.get(id);
    const icon = (await getBookmarkIcons())[id] ?? "";

    await bookmarks.remove(id);
    await setBookmarkIcon(id, "");
    refresh();

    return restore(node, icon);
  };

  /** Back in its folder and place, under a new id, and removed again after. */
  const restore =
    (node: Bookmarks.BookmarkTreeNode, icon: string): Revert =>
    async () => {
      const restored = await bookmarks.create({
        parentId: node.parentId,
        index: node.index,
        title: node.title,
        url: node.url,
      });

      await setBookmarkIcon(restored.id, icon);
      refresh();

      return () => remove(restored.id);
    };

  /**
   * Puts an edit's text and icon back, only what's still as the edit left
   * them, and back again after: only what this put back.
   */
  const revertEdit =
    (id: string, edit: BookmarkEdit): Revert =>
    async () => {
      const [now] = await bookmarks.get(id);
      const icon = (await getBookmarkIcons())[id] ?? "";
      const text =
        edit.text &&
        now.title === edit.text.to.title &&
        now.url === edit.text.to.url
          ? edit.text
          : undefined;
      const iconEdit = edit.icon?.to === icon ? edit.icon : undefined;

      if (!text && !iconEdit) {
        return false;
      }

      if (text) {
        await bookmarks.update(id, text.from);
      }

      if (iconEdit) {
        await setBookmarkIcon(id, iconEdit.from);
      }

      refresh();

      return revertEdit(id, {
        text: text && { from: text.to, to: text.from },
        icon: iconEdit && { from: iconEdit.to, to: iconEdit.from },
      });
    };

  const deleteMutation = useMutation({
    mutationFn: remove,
    onSuccess: (undo) => {
      toastUndoable("Bookmark deleted", undo);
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
      toastUndoable(
        "Bookmark updated",
        revertEdit(id, {
          text: {
            from: { title: before.title, url: before.url },
            to: { title: after.title, url: after.url },
          },
          icon: { from: iconBefore, to: icon },
        }),
      );
    },
  });

  return { deleteMutation, editMutation };
};
