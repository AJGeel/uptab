import { MagnifyingGlassIcon } from "@phosphor-icons/react";
import {
  Fragment,
  KeyboardEvent,
  RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";

import { moveHighlight } from "@/src/services/bookmarks/moveHighlight";
import { hotkeyDescriptions } from "@/src/services/hotkeys/hotkeys";
import { cn } from "@/src/utils";

import { filterShortcuts, Joke, Shortcut } from "./shortcuts";
import Kbd from "../../../ui/Kbd";

const LIST_ID = "shortcut-list";
const optionId = (shortcut: Shortcut) => `shortcut-${shortcut.keys[0]}`;

type Props = {
  query: string;
  onQueryChange: (query: string) => void;
  /** Index into the matching shortcuts, in the order they're listed. */
  activeIndex: number | undefined;
  onActiveIndexChange: (index: number | undefined) => void;
  onRun: (shortcut: Shortcut) => void;
  inputRef: RefObject<HTMLInputElement | null>;
  /** Someone tried to open this list from this list. */
  joke: Joke | null;
};

/** Like a command menu: find a shortcut by typing, and run it with Enter. */
const ShortcutPalette = ({
  query,
  onQueryChange,
  activeIndex,
  onActiveIndexChange,
  onRun,
  inputRef,
  joke,
}: Props) => {
  const matching = filterShortcuts(query);
  const flat = matching.flatMap((group) => group.shortcuts);
  const active = activeIndex === undefined ? undefined : flat[activeIndex];
  const listRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  // A shake on every click: the animation only plays again once it's taken off.
  const jokeCount = joke?.count;

  useEffect(() => {
    const box = boxRef.current;

    if (!box || !jokeCount) {
      return;
    }

    box.classList.remove("animate-shake");
    void box.offsetWidth;
    box.classList.add("animate-shake");
  }, [jokeCount]);

  /*
   * As tall as the full list, measured while nothing is filtered: the modal is
   * centred, so a shorter list would move it while typing.
   */
  useLayoutEffect(() => {
    const list = listRef.current;

    if (list && !query.trim()) {
      list.style.minHeight = "";
      list.style.minHeight = `${list.offsetHeight}px`;
    }
  }, [query]);

  // The highlighted one stays in view as the arrows move past the edge.
  useEffect(() => {
    if (active) {
      document
        .getElementById(optionId(active))
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [active]);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      onActiveIndexChange(moveHighlight(activeIndex, event.key, flat.length));
    } else if (event.key === "Enter" && active) {
      event.preventDefault();
      onRun(active);
    }
  };

  return (
    <div
      ref={boxRef}
      onAnimationEnd={(event) =>
        event.currentTarget.classList.remove("animate-shake")
      }
      className="overflow-hidden rounded-xl border"
    >
      <label className="flex items-center gap-3 border-b px-3">
        <MagnifyingGlassIcon className="size-5 shrink-0 text-gray-500" />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded
          aria-controls={LIST_ID}
          aria-activedescendant={active && optionId(active)}
          aria-label="Find a shortcut"
          placeholder="Find a shortcut…"
          className="w-full min-w-0 bg-transparent py-2.5 text-sm caret-sky-500 outline-hidden [&::-webkit-search-cancel-button]:appearance-none"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={handleKeyDown}
        />
      </label>
      <div ref={listRef} id={LIST_ID} role="listbox" aria-label="Shortcuts">
        {matching.map((group) => (
          <Fragment key={group.title}>
            <div
              role="presentation"
              className="border-b bg-black/3 px-3 py-1.5 text-xs font-semibold tracking-wide text-gray-500 uppercase"
            >
              {group.title}
            </div>
            {group.shortcuts.map((shortcut) => {
              const index = flat.indexOf(shortcut);
              const { icon: ShortcutIcon } = shortcut;

              return (
                <div
                  key={shortcut.label}
                  id={optionId(shortcut)}
                  role="option"
                  aria-selected={shortcut === active}
                  onMouseMove={() => onActiveIndexChange(index)}
                  // Focus stays in the search, so the keys go on working after a click.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onRun(shortcut)}
                  className={cn(
                    "flex items-center gap-3 border-b px-3 py-2 last:border-b-0",
                    shortcut === active && "bg-sky-500/10",
                    "cursor-pointer",
                  )}
                >
                  <ShortcutIcon
                    className={cn(
                      "size-5 shrink-0 text-gray-500",
                      shortcut === active && "text-sky-600",
                    )}
                  />
                  <span className="min-w-0 flex-1 truncate text-sm text-gray-900">
                    {joke && shortcut.isThisList
                      ? joke.message
                      : shortcut.label}
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-xs text-gray-500">
                    {shortcut.keys.map((key, keyIndex) => (
                      <Fragment key={key}>
                        {keyIndex > 0 && <span>or</span>}
                        <Kbd size="inline" hint={false}>
                          {hotkeyDescriptions[key].keyDisplay}
                        </Kbd>
                      </Fragment>
                    ))}
                  </span>
                </div>
              );
            })}
          </Fragment>
        ))}
        {matching.length === 0 && (
          <p className="px-3 py-4 text-center text-sm text-gray-600">
            No shortcut for &ldquo;{query.trim()}&rdquo;.
          </p>
        )}
      </div>
    </div>
  );
};

export default ShortcutPalette;
