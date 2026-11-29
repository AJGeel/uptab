import { CheckCircleIcon, LockSimpleIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";

import { tips } from "@/src/components/UpdateNotification/tips";
import {
  completeTip,
  getCompletedTips,
  useCompletedTips,
} from "@/src/services/tips/completeTip";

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
  // Done in this tab, maybe after the saved ones were read.
  const doneHere = useCompletedTips(({ completed }) => completed);
  const isDone = (id: string) =>
    saved.some((done) => done === id) || doneHere.some((done) => done === id);

  useEffect(() => completeTip("viewTips"), []);

  const done = tips.filter(({ id }) => isDone(id));
  const lockedCount = tips.length - done.length;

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
        {Array.from({ length: lockedCount }, (_, index) => (
          <li
            key={index}
            className="flex items-center gap-3 rounded-xl border border-dashed border-black/15 p-3 text-gray-500"
          >
            <LockSimpleIcon className="size-5 shrink-0" />
            Locked tip
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TipsTab;
