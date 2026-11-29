import { ContextMenu as BaseMenu } from "@base-ui/react/context-menu";
import { CaretLeftIcon, CaretRightIcon, Icon } from "@phosphor-icons/react";

import { hotkeyDescriptions } from "@/src/services/hotkeys/hotkeys";
import { Hotkeys } from "@/src/services/hotkeys/types";
import { cn } from "@/src/utils";

import { itemClass } from "./ContextMenu";
import Kbd from "./Kbd";

const arrowClass =
  "flex cursor-pointer items-center rounded-lg p-2 outline-hidden select-none data-highlighted:bg-sky-500/10 data-highlighted:text-sky-800 dark:data-highlighted:bg-sky-500/25 dark:data-highlighted:text-sky-300";

/**
 * Back, the thing itself, and forward, on one line: like the buttons on the
 * homescreen. The arrows keep the menu open, to step through several.
 */
const MenuStepper = ({
  icon: ItemIcon,
  label,
  previousLabel,
  nextLabel,
  onClick,
  onPrevious,
  onNext,
  keepsOpen = true,
  hotkey,
  previousHotkey,
  nextHotkey,
}: {
  icon: Icon;
  label: string;
  /** Shown after the label. The arrows' keys look like the arrows already. */
  hotkey?: Hotkeys;
  previousHotkey?: Hotkeys;
  nextHotkey?: Hotkeys;
  previousLabel: string;
  nextLabel: string;
  onClick: () => void;
  onPrevious: () => void;
  onNext: () => void;
  /** Off when the arrows open something else instead. */
  keepsOpen?: boolean;
}) => (
  <div className="flex items-center gap-0.5">
    <BaseMenu.Item
      aria-label={previousLabel}
      aria-keyshortcuts={previousHotkey}
      closeOnClick={!keepsOpen}
      onClick={onPrevious}
      className={arrowClass}
    >
      <CaretLeftIcon className="size-4" />
    </BaseMenu.Item>
    <BaseMenu.Item
      onClick={onClick}
      aria-keyshortcuts={hotkey}
      className={cn(itemClass, "grow justify-center")}
    >
      <ItemIcon className="size-4" />
      {label}
      {hotkey && (
        <Kbd hint={false}>{hotkeyDescriptions[hotkey].keyDisplay}</Kbd>
      )}
    </BaseMenu.Item>
    <BaseMenu.Item
      aria-label={nextLabel}
      aria-keyshortcuts={nextHotkey}
      closeOnClick={!keepsOpen}
      onClick={onNext}
      className={arrowClass}
    >
      <CaretRightIcon className="size-4" />
    </BaseMenu.Item>
  </div>
);

export default MenuStepper;
