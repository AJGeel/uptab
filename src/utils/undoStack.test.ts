import { describe, expect, it } from "vitest";

import { createUndoStack } from "./undoStack";

const entry = (id: string) => ({ id, label: id, revert: () => false as const });

describe("createUndoStack", () => {
  it("takes the newest entry first", () => {
    const stack = createUndoStack();
    stack.push(entry("a"));
    stack.push(entry("b"));

    expect(stack.take("undo")?.id).toBe("b");
    expect(stack.take("undo")?.id).toBe("a");
    expect(stack.take("undo")).toBeUndefined();
  });

  it("takes an entry by id, once", () => {
    const stack = createUndoStack();
    stack.push(entry("a"));
    stack.push(entry("b"));

    expect(stack.take("undo", "a")?.id).toBe("a");
    expect(stack.take("undo", "a")).toBeUndefined();
    expect(stack.take("undo")?.id).toBe("b");
  });

  it("keeps the newest twenty", () => {
    const stack = createUndoStack();
    for (let index = 0; index < 25; index++) {
      stack.push(entry(String(index)));
    }

    expect(stack.take("undo", "4")).toBeUndefined();
    expect(stack.take("undo", "5")?.id).toBe("5");
  });

  it("redoes what was undone, newest first, and undoes it again", () => {
    const stack = createUndoStack();
    stack.push(entry("a"));
    stack.push(entry("b"));

    stack.put("redo", stack.take("undo")!);
    stack.put("redo", stack.take("undo")!);

    const redone = stack.take("redo")!;
    expect(redone.id).toBe("a");
    stack.put("undo", redone);
    expect(stack.take("redo")?.id).toBe("b");
    expect(stack.take("undo")?.id).toBe("a");
  });

  it("can't redo once there's a new change", () => {
    const stack = createUndoStack();
    stack.push(entry("a"));
    stack.put("redo", stack.take("undo")!);
    stack.push(entry("b"));

    expect(stack.take("redo")).toBeUndefined();
  });
});
