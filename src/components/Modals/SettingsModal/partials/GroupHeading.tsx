import { cn } from "@/src/utils";

import { SettingEntry } from "../settingsTypes";

type Props = {
  entry: SettingEntry;
  /** The entry above it, if any. */
  previous?: SettingEntry;
};

/** Over the first entry of a group inside a section, while searching too. */
const GroupHeading = ({ entry, previous }: Props) => {
  if (!entry.group || entry.group === previous?.group) {
    return null;
  }

  // The About cards have their own borders: a line under them is one too many.
  const isAfterCards =
    previous?.kind === "custom" && previous.content === "about";

  return (
    <h3
      className={cn(
        "mx-3 mb-1 text-sm font-semibold text-gray-500",
        // First in the section, or after the cards: no line needed.
        previous && !isAfterCards
          ? "mt-3 border-t border-black/10 pt-4"
          : "mt-4",
      )}
    >
      {entry.group}
    </h3>
  );
};

export default GroupHeading;
