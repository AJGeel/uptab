import { describe, expect, it } from "vitest";

import { createUndoStack } from "./undoStack";

const entry = (id: string) => ({ id, label: id, undo: () => true });

describe("createUndoStack", () => {
  it("takes the newest entry first", () => {
    const stack = createUndoStack();
    stack.push(entry("a"));
    stack.push(entry("b"));

    expect(stack.take()?.id).toBe("b");
    expect(stack.take()?.id).toBe("a");
    expect(stack.take()).toBeUndefined();
  });

  it("takes an entry by id, once", () => {
    const stack = createUndoStack();
    stack.push(entry("a"));
    stack.push(entry("b"));

    expect(stack.take("a")?.id).toBe("a");
    expect(stack.take("a")).toBeUndefined();
    expect(stack.take()?.id).toBe("b");
  });

  it("keeps the newest twenty", () => {
    const stack = createUndoStack();
    for (let index = 0; index < 25; index++) {
      stack.push(entry(String(index)));
    }

    expect(stack.take("4")).toBeUndefined();
    expect(stack.take("5")?.id).toBe("5");
  });
});
