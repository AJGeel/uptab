import { isDeepEqual } from "@/src/utils/isDeepEqual";

import { Shortlink, UUID } from "./types";

/*
 * Undoing a change to the shortlinks, applied to the list as it is now. Each
 * leaves the list alone when the change can't be undone any more.
 */

/** Puts a deleted link back where it was. */
export const withRestored = (
  list: Shortlink[],
  item: Shortlink,
  index: number,
) =>
  list.some((link) => link.id === item.id)
    ? list
    : [...list.slice(0, index), item, ...list.slice(index)];

/** Takes an added link out again. */
export const withoutLink = (list: Shortlink[], id: UUID) =>
  list.filter((link) => link.id !== id);

/** Swaps two links back. */
export const withSwapped = (list: Shortlink[], a: UUID, b: UUID) => {
  const indexA = list.findIndex((link) => link.id === a);
  const indexB = list.findIndex((link) => link.id === b);

  if (indexA === -1 || indexB === -1) {
    return list;
  }

  return list.map((link, index) =>
    index === indexA ? list[indexB] : index === indexB ? list[indexA] : link,
  );
};

/** Puts an edited link back as it was, unless it was edited again since. */
export const withReverted = (
  list: Shortlink[],
  before: Shortlink,
  after: Shortlink,
) => list.map((link) => (isDeepEqual(link, after) ? before : link));
