import { describe, expect, it } from "vitest";

import { isDeepEqual } from "./isDeepEqual";

describe("isDeepEqual", () => {
  it("ignores the order of keys", () => {
    expect(
      isDeepEqual(
        { id: "a", title: "A", nested: { x: 1, y: [1, 2] } },
        { nested: { y: [1, 2], x: 1 }, title: "A", id: "a" },
      ),
    ).toBe(true);
  });

  it("treats a key set to undefined as left out", () => {
    expect(isDeepEqual({ id: "a", icon: undefined }, { id: "a" })).toBe(true);
  });

  it("tells different values apart", () => {
    expect(isDeepEqual({ a: 1 }, { a: 2 })).toBe(false);
    expect(isDeepEqual([1, 2], [2, 1])).toBe(false);
    expect(isDeepEqual({ a: [] }, { a: {} })).toBe(false);
    expect(isDeepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(isDeepEqual(null, {})).toBe(false);
  });

  it("tells arrays of different lengths apart, undefined items included", () => {
    expect(isDeepEqual([1, undefined], [1])).toBe(false);
    expect(isDeepEqual([undefined], [])).toBe(false);
  });
});
