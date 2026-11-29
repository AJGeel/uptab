import { storage } from "webextension-polyfill";

const SHOWN_KEY = "tipsShown";
/** The share of new tabs that show a tip. */
const TIP_CHANCE = 1 / 4;

/** When each tip was last shown, by id. */
export type TipHistory = Record<string, number>;

/** Rolled once per tab: about one in four gets a tip (all of them on dev). */
export const isTipTab =
  import.meta.env.VITE_IS_DEV === "true" || Math.random() < TIP_CHANCE;

/**
 * The tip shown the longest ago, of those that apply and aren't done yet: one
 * never shown first, in the list's order. So they take turns, a tip about a
 * hidden card waits, and one that's been done never comes back.
 */
export const getNextTip = <
  C,
  T extends { id: string; when?: (context: C) => boolean },
>(
  tips: T[],
  { shown, completed }: { shown: TipHistory; completed: string[] },
  context: C,
) =>
  tips
    .filter(
      ({ id, when }) => !completed.includes(id) && (when?.(context) ?? true),
    )
    .reduce<T | undefined>(
      (next, tip) =>
        !next || (shown[tip.id] ?? 0) < (shown[next.id] ?? 0) ? tip : next,
      undefined,
    );

export const getTipHistory = async (): Promise<TipHistory> =>
  ((await storage.local.get(SHOWN_KEY))[SHOWN_KEY] as TipHistory | undefined) ??
  {};

export const setTipShown = async (id: string) => {
  await storage.local.set({
    [SHOWN_KEY]: { ...(await getTipHistory()), [id]: Date.now() },
  });
};
