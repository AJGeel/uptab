import { describe, expect, it } from "vitest";

import {
  withoutLink,
  withRestored,
  withReverted,
  withSwapped,
} from "./restoreShortlinks";
import { Shortlink } from "./types";

const link = (id: string, title = id): Shortlink => ({
  id,
  title,
  subtitle: "",
  url: `https://${id}.com`,
});

const ids = (list: Shortlink[]) => list.map((item) => item.id);

describe("withRestored", () => {
  it("puts a link back at its place", () => {
    expect(ids(withRestored([link("a"), link("c")], link("b"), 1))).toEqual([
      "a",
      "b",
      "c",
    ]);
  });

  it("puts it last when the list got shorter", () => {
    expect(ids(withRestored([link("a")], link("b"), 4))).toEqual(["a", "b"]);
  });

  it("doesn't add it twice", () => {
    const list = [link("a"), link("b")];

    expect(withRestored(list, link("b"), 0)).toBe(list);
  });
});

describe("withoutLink", () => {
  it("takes the link out", () => {
    expect(ids(withoutLink([link("a"), link("b")], "a"))).toEqual(["b"]);
  });
});

describe("withSwapped", () => {
  it("swaps two links, wherever they are now", () => {
    const list = [link("a"), link("b"), link("c")];

    expect(ids(withSwapped(list, "a", "c"))).toEqual(["c", "b", "a"]);
  });

  it("leaves the list when one is gone", () => {
    const list = [link("a"), link("b")];

    expect(withSwapped(list, "a", "x")).toBe(list);
  });
});

describe("withReverted", () => {
  it("puts the old version back", () => {
    const before = link("a", "Old");
    const after = link("a", "New");

    expect(withReverted([after], before, after)).toEqual([before]);
  });

  it("puts it back when storage reordered its keys", () => {
    const before = link("a", "Old");
    const after: Shortlink = { ...link("a", "New"), icon: "🔥" };
    const fromStorage: Shortlink = {
      icon: "🔥",
      url: after.url,
      subtitle: "",
      title: "New",
      id: "a",
    };

    expect(withReverted([fromStorage], before, after)).toEqual([before]);
  });

  it("keeps a later edit", () => {
    const later = link("a", "Later");

    expect(withReverted([later], link("a", "Old"), link("a", "New"))).toEqual([
      later,
    ]);
  });
});
