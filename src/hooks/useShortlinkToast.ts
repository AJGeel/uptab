import { useQueryClient } from "@tanstack/react-query";

import { toastUndoable } from "@/src/components/ui/toast";
import { getShortlinks } from "@/src/services/shortlinks/getShortlinks";
import { reorderShortlinks } from "@/src/services/shortlinks/reorderShortlinks";
import { Shortlink } from "@/src/services/shortlinks/types";
import { isDeepEqual } from "@/src/utils/isDeepEqual";
import { Revert } from "@/src/utils/undoStack";

import { SHORTLINK_QUERY_KEY } from "./queries/useShortlinks";

/**
 * Says a change to the shortlinks happened, in a toast that can undo it. The
 * undo, and the redo after it, get the list as it is by then, from storage.
 */
export const useShortlinkToast = () => {
  const queryClient = useQueryClient();

  const revert =
    (restore: (list: Shortlink[]) => Shortlink[]): Revert =>
    async () => {
      const list = await getShortlinks();
      const restored = restore(list);

      if (isDeepEqual(restored, list)) {
        return false;
      }

      await reorderShortlinks(restored);
      queryClient.setQueryData(SHORTLINK_QUERY_KEY, restored);

      // Back again, unless the list changed since.
      return revert((now) => (isDeepEqual(now, restored) ? list : now));
    };

  return (label: string, restore: (list: Shortlink[]) => Shortlink[]) =>
    toastUndoable(label, revert(restore));
};
