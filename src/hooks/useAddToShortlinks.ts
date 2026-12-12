import { useMutation, useQueryClient } from "@tanstack/react-query";

import { addShortlink } from "@/src/services/shortlinks";
import { withoutLink } from "@/src/services/shortlinks/restoreShortlinks";

import { SHORTLINK_QUERY_KEY } from "./queries/useShortlinks";
import { useShortlinkToast } from "./useShortlinkToast";

/** Adds a page to the shortlinks, in a toast that can take it out again. */
export const useAddToShortlinks = () => {
  const queryClient = useQueryClient();
  const shortlinkToast = useShortlinkToast();

  const addMutation = useMutation({
    mutationFn: addShortlink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHORTLINK_QUERY_KEY });
    },
  });

  return async ({
    title,
    url,
    icon,
  }: {
    title: string;
    url: string;
    icon?: string;
  }) => {
    const id = crypto.randomUUID();

    await addMutation.mutateAsync({ id, url, title, subtitle: "", icon });
    shortlinkToast("Added to shortlinks", (list) => withoutLink(list, id));
  };
};
