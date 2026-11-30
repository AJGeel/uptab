import { CheckCircleIcon, LockSimpleIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { toast } from "@/src/components/ui/toast";
import { tips } from "@/src/components/UpdateNotification/tips";
import { useSettings } from "@/src/hooks/useSettings";
import {
  completeTip,
  getCompletedTips,
  useCompletedTips,
} from "@/src/services/tips/completeTip";

/** What a locked tip is called, at random. */
const LOCKED_NAMES = [
  "Locked tip",
  "Top secret",
  "Classified",
  "Still a mystery",
  "Under wraps",
  "Redacted",
  "Nice try",
  "Not yet, friend",
  "Hidden gem",
  "Shh…",
  "???",
];

/** The "hint", which is no hint at all. */
const HINTS = [
  "Psst… keep an eye on the top right corner 👀",
  "Hint: the top right corner knows things.",
  "Watch the top right corner. Closely. 👀",
  "Rumour has it the top right corner gives out tips.",
  "The answers lie in the top right corner. Probably.",
  "Top right corner. That's all I'm saying. 🤐",
  "Have you tried looking in the top right corner?",
  "Keep your eyes peeled on the top right corner.",
];

/** How long before you can ask for another hint. */
const HINT_COOLDOWN_MS = 10_000;

let lastHint: string | undefined;

/** A different one from the last time. */
const pickHint = () => {
  const options = HINTS.filter((hint) => hint !== lastHint);

  lastHint = options[Math.floor(Math.random() * options.length)];

  return lastHint;
};

/** A random name for each locked tip, never the same as the one above it. */
const pickLockedNames = (count: number) =>
  Array.from({ length: count }).reduce<string[]>((names) => {
    const options = LOCKED_NAMES.filter((name) => name !== names.at(-1));

    return [...names, options[Math.floor(Math.random() * options.length)]];
  }, []);

/**
 * The tips done so far, and a count of the rest. The ones still to do stay
 * locked, without their text: finding them is the fun. Opening this is a tip.
 */
const TipsTab = () => {
  const { data: saved = [] } = useQuery({
    queryKey: ["tips", "completed"],
    queryFn: getCompletedTips,
    networkMode: "always",
  });
  const { data: settings } = useSettings();
  // Done in this tab, maybe after the saved ones were read.
  const doneHere = useCompletedTips(({ completed }) => completed);
  const isDone = (id: string) =>
    saved.some((done) => done === id) || doneHere.some((done) => done === id);

  useEffect(() => completeTip("viewTips"), []);

  // Picked once, for as many as there are tips: fewer locked ones take the first few.
  const [lockedNames] = useState(() => pickLockedNames(tips.length));
  // The locked tips someone just asked a hint for: their button rests a while.
  const [hinted, setHinted] = useState<string[]>([]);

  const askHint = (id: string) => {
    toast(pickHint());
    setHinted((ids) => [...ids, id]);
    setTimeout(
      () => setHinted((ids) => ids.filter((hintedId) => hintedId !== id)),
      HINT_COOLDOWN_MS,
    );
  };

  const done = tips.filter(({ id }) => isDone(id));
  const locked = tips.filter(({ id }) => !isDone(id));
  const lockedCount = locked.length;

  // With tips off there's nothing to unlock, so nothing to show.
  if (settings?.sidebar.showTips === false) {
    return (
      <p
        className="mx-3 mt-2 border-y border-black/10 py-10 text-sm text-gray-700"
        data-setting="tips.overview"
      >
        Tips are off, so there&apos;s nothing to unlock. Turn them back on to
        see your progress and find the rest.
      </p>
    );
  }

  return (
    <div className="px-3" data-setting="tips.overview">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-gray-700">
          {lockedCount === 0
            ? "All done! You know UpTab inside out. Wait, were you expecting a present for completing all tips? Too bad dude!"
            : "Keep using UpTab to unlock the rest. What happens when you unlock all tips? Absolutely nothing."}
        </p>
        <p className="shrink-0 text-2xl font-bold tabular-nums">
          {done.length}
          <span className="text-base font-semibold text-gray-500">
            {" "}
            / {tips.length}
          </span>
        </p>
      </div>
      <div
        role="progressbar"
        aria-label="Tips completed"
        aria-valuemin={0}
        aria-valuemax={tips.length}
        aria-valuenow={done.length}
        className="mt-2 h-2 overflow-hidden rounded-full bg-black/10"
      >
        <div
          className="h-full rounded-full bg-sky-500 transition-[width] duration-500"
          style={{ width: `${(done.length / tips.length) * 100}%` }}
        />
      </div>

      <ul className="mt-5 space-y-2">
        {done.map((tip) => (
          <li
            key={tip.id}
            className="flex items-start gap-3 rounded-xl bg-sky-500/10 p-3 dark:bg-sky-500/20"
          >
            <CheckCircleIcon
              weight="fill"
              className="mt-0.5 size-5 shrink-0 text-sky-600 dark:text-sky-400"
            />
            <span>{tip.content}</span>
          </li>
        ))}
        {locked.map(({ id }, index) => {
          // Its id is only a key: the tip itself stays hidden.
          const isHinted = hinted.includes(id);

          return (
            <li
              key={id}
              className="group flex items-center gap-3 rounded-xl border border-dashed border-black/15 p-3 text-gray-500"
            >
              <LockSimpleIcon className="size-5 shrink-0" />
              <span className="grow">{lockedNames[index]}</span>
              {/* In place but invisible until hovered, so showing it moves nothing. Resting after a hint. */}
              <button
                disabled={isHinted}
                className="-my-1 shrink-0 rounded-lg px-2 py-1 text-sm font-medium text-sky-700 opacity-0 duration-150 group-focus-within:opacity-100 group-hover:opacity-100 not-disabled:hover:bg-sky-500/10 focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:outline-hidden disabled:cursor-default disabled:text-gray-500 dark:text-sky-300 dark:disabled:text-gray-500"
                onClick={() => askHint(id)}
              >
                Get a hint
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default TipsTab;
