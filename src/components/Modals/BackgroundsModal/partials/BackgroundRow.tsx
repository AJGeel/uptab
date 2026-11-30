import { CheckCircleIcon, CircleIcon } from "@phosphor-icons/react";
import { useEffect, useState } from "react";

import { cn } from "@/src/utils";

export type Cover = {
  id: string;
  /** Shown while the thumbnail loads, or if there is none. */
  color: string;
  thumbnailUrl: string | null;
};

type Props = {
  name: string;
  blurb?: string;
  count: number;
  /** Up to 4 photos, shown as a strip of thumbnails. */
  covers: Cover[];
  isSelected: boolean;
  /** Added to the catalogue since the user last saw the list. */
  isNew: boolean;
  /** The last selected background can't be turned off. */
  isLocked: boolean;
  onClick: () => void;
};

/** One row of the backgrounds table: click it to turn the theme on or off. */
const BackgroundRow = ({
  name,
  blurb,
  count,
  covers,
  isSelected,
  isNew,
  isLocked,
  onClick,
}: Props) => {
  // Set when the locked row is clicked: it shakes and says why.
  const [isNudging, setIsNudging] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  useEffect(() => {
    if (!isNudging) {
      return;
    }

    const timeout = setTimeout(() => setIsNudging(false), 2000);

    return () => clearTimeout(timeout);
  }, [isNudging]);

  const nudge = () => {
    setIsNudging(true);
    setIsShaking(true);
  };

  const Check = isSelected ? CheckCircleIcon : CircleIcon;

  return (
    <button
      type="button"
      aria-pressed={isSelected}
      onClick={isLocked ? nudge : onClick}
      onAnimationEnd={() => setIsShaking(false)}
      className={cn(
        "flex w-full items-stretch gap-3 pl-3 text-left ring-sky-500 duration-150 ring-inset hover:bg-black/3 focus-visible:ring-2 focus-visible:outline-hidden",
        isLocked && "cursor-default",
        isShaking && "animate-shake",
      )}
    >
      <Check
        weight={isSelected ? "fill" : "regular"}
        className={cn(
          "size-5 shrink-0 self-center",
          isSelected ? "text-sky-500" : "text-gray-400",
        )}
      />
      <span
        className={cn(
          "flex min-w-0 flex-1 flex-col justify-center py-2 duration-150",
          !isSelected && "opacity-60",
        )}
      >
        <span className="flex items-center gap-2">
          <span className="truncate text-sm font-semibold">{name}</span>
          <span className="shrink-0 rounded-full bg-black/5 px-1.5 text-xs text-gray-600 tabular-nums">
            {count} {count === 1 ? "photo" : "photos"}
          </span>
          {isNew && (
            <span className="shrink-0 rounded-full bg-sky-500/15 px-1.5 text-xs font-medium text-sky-800 dark:text-sky-300">
              New
            </span>
          )}
        </span>
        <span
          aria-live="polite"
          title={isNudging ? undefined : blurb}
          className={cn(
            "line-clamp-2 text-xs text-gray-600",
            isNudging && "text-sky-600",
          )}
        >
          {isNudging ? "Keep one background on" : blurb}
        </span>
      </span>
      {/*
       * As wide as four, so the columns line up when a theme has fewer. Full
       * bleed: as tall as the row, and up to its right edge.
       */}
      <span className="flex w-40 shrink-0 justify-end">
        <span className={cn("flex duration-150", !isSelected && "opacity-60")}>
          {covers.map((cover) => (
            <span
              key={cover.id}
              className="w-10 bg-cover bg-center"
              style={{
                backgroundColor: cover.color,
                backgroundImage: cover.thumbnailUrl
                  ? `url("${cover.thumbnailUrl}")`
                  : undefined,
              }}
            />
          ))}
        </span>
      </span>
    </button>
  );
};

export default BackgroundRow;
