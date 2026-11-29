import { cn } from "@/src/utils";

import { SettingEntry } from "../settingsTypes";

type Props = {
  entry: SettingEntry;
  /** The entry above it, if any. */
  previous?: SettingEntry;
};

/** Over the first entry of a group inside a section, while searching too. */
const GroupHeading = ({ entry, previous }: Props) =>
  entry.group &&
  entry.group !== previous?.group && (
    <h3
      className={cn(
        "mx-3 mb-1 text-sm font-semibold text-gray-500",
        // First in the section: the section's own heading is right above it.
        previous ? "mt-3 border-t border-black/10 pt-4" : "mt-4",
      )}
    >
      {entry.group}
    </h3>
  );

export default GroupHeading;
