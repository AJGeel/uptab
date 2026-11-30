/**
 * Whether two pieces of plain data hold the same values. Key order doesn't
 * matter: storage can hand objects back with their keys in another order.
 */
export const isDeepEqual = (a: unknown, b: unknown): boolean => {
  if (Object.is(a, b)) {
    return true;
  }

  if (
    typeof a !== "object" ||
    typeof b !== "object" ||
    a === null ||
    b === null ||
    Array.isArray(a) !== Array.isArray(b)
  ) {
    return false;
  }

  if (Array.isArray(a) && a.length !== (b as unknown[]).length) {
    return false;
  }

  // Keys set to undefined are left out, as storage leaves them out.
  const keysOf = (value: object) =>
    Object.keys(value).filter(
      (key) => (value as Record<string, unknown>)[key] !== undefined,
    );
  const keysA = keysOf(a);
  const keysB = keysOf(b);

  return (
    keysA.length === keysB.length &&
    keysA.every((key) =>
      isDeepEqual(
        (a as Record<string, unknown>)[key],
        (b as Record<string, unknown>)[key],
      ),
    )
  );
};
