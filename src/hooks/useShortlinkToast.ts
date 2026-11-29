import { useQueryClient } from "@tanstack/react-query";

import { toastUndoable } from "@/src/components/ui/toast";
import { getShortlinks } from "@/src/services/shortlinks/getShortlinks";
import { reorderShortlinks } from "@/src/services/shortlinks/reorderShortlinks";
import { Shortlink } from "@/src/services/shortlinks/types";
import { isDeepEqual } from "@/src/utils/isDeepEqual";

import { SHORTLINK_QUERY_KEY } from "./queries/useShortlinks";

/**
 * Says a change to the shortlinks happened, in a toast that can undo it. The
 * undo gets the list as it is by then, from storage.
 */
export const useShortlinkToast = () => {
  const queryClient = useQueryClient();

  return (label: string, restore: (list: Shortlink[]) => Shortlink[]) =>
    toastUndoable(label, async () => {
      const list = await getShortlinks();
      const restored = restore(list);

      if (isDeepEqual(restored, list)) {
        return false;
      }

      await reorderShortlinks(restored);
      queryClient.setQueryData(SHORTLINK_QUERY_KEY, restored);

      return true;
    });
};
