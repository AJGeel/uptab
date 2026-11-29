import { useSettings } from "@/src/hooks/useSettings";
import { cn } from "@/src/utils";

import Button, { buttonVariants } from "../../../ui/Button";
import SegmentedControl from "../../../ui/SegmentedControl";
import { settingEntries } from "../settingEntries";
import { SegmentedEntry } from "../settingsRegistry";
import { optionLabel } from "../settingsTypes";

type Props = {
  /** Ids of the preferences to show, which have to be choices from a few options. */
  ids: string[];
  /** Where to find these, and the rest of the preferences. */
  onOpenAll: () => void;
  className?: string;
};

/** A few preferences, compact, for changing them where they matter. */
const QuickSettings = ({ ids, onOpenAll, className }: Props) => {
  const { data: settings, updateSettings } = useSettings();

  if (!settings) {
    return null;
  }

  const entries = ids
    .map((id) => settingEntries.find((entry) => entry.id === id))
    .filter((entry): entry is SegmentedEntry => entry?.kind === "segmented");

  return (
    <div
      className={cn(
        "mb-4 rounded-xl border bg-surface/60 px-3 py-2",
        className,
      )}
    >
      <div className="grid items-center gap-x-8 gap-y-2 sm:grid-cols-2">
        {entries.map((entry) => (
          <div
            key={entry.id}
            className="flex items-center justify-between gap-3"
          >
            <span className="text-sm font-medium whitespace-nowrap">
              {entry.title}
            </span>
            <SegmentedControl
              compact
              ariaLabel={entry.title}
              value={entry.get(settings)}
              options={entry.options}
              onValueChange={(value) =>
                updateSettings(
                  entry.set(settings, value),
                  optionLabel(entry, value),
                )
              }
            />
          </div>
        ))}
        {/* Next to a lone setting, or on a line of its own under an even number. */}
        <p
          className={cn(
            "text-xs text-gray-600",
            entries.length % 2 === 0 ? "sm:col-span-2" : "sm:text-right",
          )}
        >
          These live{" "}
          <Button
            label="in your preferences"
            variant={buttonVariants.inline}
            onClick={onOpenAll}
          />{" "}
          too.
        </p>
      </div>
    </div>
  );
};

export default QuickSettings;
