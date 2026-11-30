import { describe, expect, it } from "vitest";

import { filterShortcuts } from "./shortcuts";

const labels = (query: string) =>
  filterShortcuts(query).flatMap((group) =>
    group.shortcuts.map((shortcut) => shortcut.label),
  );

describe("filterShortcuts", () => {
  it("lists every shortcut, in groups, without a search", () => {
    expect(filterShortcuts("").map((group) => group.title)).toEqual([
      "Photos",
      "Open",
      "Changes",
    ]);
    expect(labels("")).toContain("Preferences");
  });

  it("finds a shortcut by its label, a keyword or its key", () => {
    expect(labels("prefer")).toEqual(["Preferences"]);
    expect(labels("settings")).toEqual(["Preferences"]);
    expect(labels("m")).toContain("Preferences");
  });

  it("needs every word to match, and drops empty groups", () => {
    expect(labels("next photo")).toEqual(["Next photo"]);
    expect(filterShortcuts("dark").map((group) => group.title)).toEqual([
      "Open",
    ]);
  });

  it("finds nothing for a word nothing has", () => {
    expect(filterShortcuts("zeppelin")).toEqual([]);
  });
});
