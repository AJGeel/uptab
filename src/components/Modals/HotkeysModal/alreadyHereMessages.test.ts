import { afterEach, describe, expect, it, vi } from "vitest";

import {
  ALREADY_HERE_MESSAGES,
  pickAlreadyHereMessage,
} from "./alreadyHereMessages";

describe("pickAlreadyHereMessage", () => {
  afterEach(() => vi.restoreAllMocks());

  it("can pick every message, and never goes past the list", () => {
    const picks = [0, 0.999999].map((random) => {
      vi.spyOn(Math, "random").mockReturnValue(random);

      return pickAlreadyHereMessage();
    });

    expect(picks).toEqual([
      ALREADY_HERE_MESSAGES[0],
      ALREADY_HERE_MESSAGES.at(-1),
    ]);
  });

  it("never picks the one before", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);

    expect(pickAlreadyHereMessage(ALREADY_HERE_MESSAGES[0])).toBe(
      ALREADY_HERE_MESSAGES[1],
    );
  });

  it("has short messages, without repeats or emoji", () => {
    expect(new Set(ALREADY_HERE_MESSAGES).size).toBe(
      ALREADY_HERE_MESSAGES.length,
    );

    for (const message of ALREADY_HERE_MESSAGES) {
      // On one line in the row, so it doesn't grow.
      expect(message.length).toBeLessThanOrEqual(38);
      expect(message).not.toMatch(/\p{Extended_Pictographic}/u);
    }
  });
});
