import { describe, expect, it, vi } from "vitest";

vi.mock("webextension-polyfill", () => ({ storage: { local: {} } }));

import { getNextTip } from "./tipSchedule";

describe("getNextTip", () => {
  const tips = [
    { id: "a" },
    { id: "b", when: (isOn: boolean) => isOn },
    { id: "c" },
  ];

  it("gives the first tip never shown", () => {
    expect(getNextTip(tips, { shown: {}, completed: [] }, true)?.id).toBe("a");
    expect(getNextTip(tips, { shown: { a: 1 }, completed: [] }, true)?.id).toBe(
      "b",
    );
  });

  it("skips a tip that doesn't apply", () => {
    expect(
      getNextTip(tips, { shown: { a: 1 }, completed: [] }, false)?.id,
    ).toBe("c");
  });

  it("starts over with the one shown longest ago, once all are shown", () => {
    expect(
      getNextTip(tips, { shown: { a: 3, b: 1, c: 2 }, completed: [] }, true)
        ?.id,
    ).toBe("b");
    expect(
      getNextTip(tips, { shown: { a: 3, b: 1, c: 2 }, completed: [] }, false)
        ?.id,
    ).toBe("c");
  });

  it("never gives a tip that's been done", () => {
    expect(
      getNextTip(tips, { shown: {}, completed: ["a", "b"] }, true)?.id,
    ).toBe("c");
  });

  it("gives nothing when no tip applies", () => {
    expect(
      getNextTip([tips[1]], { shown: {}, completed: [] }, false),
    ).toBeUndefined();
  });
});
