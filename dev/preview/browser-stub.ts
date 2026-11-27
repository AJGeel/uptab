/**
 * Stands in for `webextension-polyfill` in the preview, which runs as a plain
 * web page: the real module throws outside an extension. Storage is real but
 * in memory; every other API resolves to nothing.
 */
type Items = Record<string, unknown>;

const createArea = () => {
  const items: Items = {};

  return {
    get: (keys?: string | string[] | null) => {
      const wanted = keys ? [keys].flat() : Object.keys(items);

      return Promise.resolve(
        Object.fromEntries(
          wanted.filter((key) => key in items).map((key) => [key, items[key]]),
        ),
      );
    },
    set: (next: Items) => {
      Object.assign(items, next);

      return Promise.resolve();
    },
    remove: (keys: string | string[]) => {
      [keys].flat().forEach((key) => delete items[key]);

      return Promise.resolve();
    },
  };
};

const noopEvent = {
  addListener: () => {},
  removeListener: () => {},
  hasListener: () => false,
};

/** Any call resolves to undefined, any event ignores its listeners. */
const inert = (path: string): unknown =>
  new Proxy(() => Promise.resolve(undefined), {
    get: (_target, name) =>
      typeof name === "string" && /^on[A-Z]/.test(name)
        ? noopEvent
        : inert(`${path}.${String(name)}`),
  });

const api = (name: string, overrides: Record<string, unknown> = {}) =>
  new Proxy(overrides, {
    get: (target, key) =>
      key in target ? target[key as string] : inert(`${name}.${String(key)}`),
  });

export const storage = api("storage", {
  local: createArea(),
  sync: createArea(),
  onChanged: noopEvent,
});
export const runtime = api("runtime", {
  getManifest: () => ({ version: "preview" }),
  getURL: (path: string) => `/${path}`,
});
export const bookmarks = api("bookmarks", {
  getTree: () => Promise.resolve([]),
  search: () => Promise.resolve([]),
});
export const history = api("history", { search: () => Promise.resolve([]) });
export const permissions = api("permissions", {
  contains: () => Promise.resolve(false),
});
export const tabs = api("tabs");
export const windows = api("windows");

export default {
  storage,
  runtime,
  bookmarks,
  history,
  permissions,
  tabs,
  windows,
};
