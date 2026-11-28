const STORAGE_KEY = "uptab.tabOpens";

/** Opening this many tabs within the window counts as refreshing for an egg. */
const MAX_OPENS = 3;
const WINDOW_MS = 60 * 1000;

/**
 * Notes that a tab opened, and says whether tabs are opening in quick
 * succession. Opens while it's suppressed still count, so it lasts until
 * things have been quiet for the window.
 */
export const registerTabOpen = (now = Date.now()) => {
  let opens: number[] = [];

  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "[]",
    );

    if (Array.isArray(saved)) {
      opens = saved.filter(
        (time): time is number =>
          typeof time === "number" && now - time >= 0 && now - time < WINDOW_MS,
      );
    }
  } catch {
    // Unreadable or blocked storage: start over.
  }

  opens.push(now);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(opens));
  } catch {
    // Without storage there's no memory, so nothing to suppress.
  }

  return opens.length >= MAX_OPENS;
};
