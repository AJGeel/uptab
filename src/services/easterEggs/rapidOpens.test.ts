import { beforeEach, describe, expect, it } from "vitest";

import { registerTabOpen } from "./rapidOpens";

const store = new Map<string, string>();

beforeEach(() => {
  store.clear();
  globalThis.localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
  } as Storage;
});

describe("registerTabOpen", () => {
  it("lets the first two tabs in a minute through, then suppresses", () => {
    expect([0, 1000, 2000, 3000].map((now) => registerTabOpen(now))).toEqual([
      false,
      false,
      true,
      true,
    ]);
  });

  it("keeps suppressing while the tabs keep coming, then calms down", () => {
    [0, 30_000, 59_000].forEach((now) => registerTabOpen(now));

    expect(registerTabOpen(80_000)).toBe(true);
    expect(registerTabOpen(200_000)).toBe(false);
  });

  it("is unaffected by tabs opened minutes apart", () => {
    const results = [0, 120_000, 240_000, 360_000].map((now) =>
      registerTabOpen(now),
    );

    expect(results).toEqual([false, false, false, false]);
  });

  it("copes with junk or blocked storage", () => {
    store.set("uptab.tabOpens", "nope");
    expect(registerTabOpen(1000)).toBe(false);

    globalThis.localStorage = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    } as unknown as Storage;
    expect(registerTabOpen(1000)).toBe(false);
  });
});
