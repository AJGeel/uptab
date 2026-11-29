import { ContextMenu as BaseMenu } from "@base-ui/react/context-menu";
import {
  CaretDownIcon,
  CheckIcon,
  GearSixIcon,
  Icon,
} from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ComponentProps, ReactNode } from "react";

import { useMenuSectionStore } from "@/src/hooks/stores/useMenuSectionStore";
import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import { isEditableElement } from "@/src/hooks/useKeyPress";
import { hotkeyDescriptions, hotkeys } from "@/src/services/hotkeys/hotkeys";
import { Hotkeys } from "@/src/services/hotkeys/types";
import { completeTip } from "@/src/services/tips/completeTip";
import { cn } from "@/src/utils";

import Kbd from "./Kbd";

export const itemClass =
  "flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-hidden select-none data-disabled:cursor-default data-disabled:opacity-50 data-highlighted:bg-sky-500/10 data-highlighted:text-sky-800 dark:data-highlighted:bg-sky-500/25 dark:data-highlighted:text-sky-300";

type Props = Omit<ComponentProps<"div">, "onContextMenu"> & {
  /** The menu's contents, made when it opens. */
  menu: ReactNode;
  /** Gets what was right-clicked, before the menu shows. False: nothing to show. */
  onOpen?: (target: Element) => boolean | void;
  /** "Edit preferences" at the bottom. Off where there are none, like the popup. */
  withPreferences?: boolean;
};

/**
 * A right-click menu for the area it wraps. Inside another, only the innermost
 * opens. Text fields keep the browser's own menu, for pasting.
 */
const ContextMenu = ({
  menu,
  onOpen,
  withPreferences = true,
  children,
  ...props
}: Props) => (
  <BaseMenu.Root>
    <BaseMenu.Trigger
      {...props}
      onContextMenu={(event) => {
        // From a portal, like a modal opened from in here: not part of this area.
        if (!event.currentTarget.contains(event.target as Node)) {
          event.preventBaseUIHandler();
          return;
        }

        if (isEditableElement(event.target)) {
          // Not on to the menus around it, nor to the one that blocks the browser's.
          event.stopPropagation();
          event.preventBaseUIHandler();
          return;
        }

        if (onOpen?.(event.target as Element) === false) {
          event.preventBaseUIHandler();
        } else {
          completeTip("rightClick");
        }
      }}
    >
      {children}
    </BaseMenu.Trigger>

    <BaseMenu.Portal>
      <BaseMenu.Positioner className="z-50">
        <BaseMenu.Popup className="min-w-52 rounded-xl border bg-surface/95 p-1 text-black shadow-lg outline-hidden backdrop-blur-lg backdrop-brightness-190 backdrop-saturate-150 transition-opacity duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0">
          {menu}
          {withPreferences && <PreferencesItem />}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  </BaseMenu.Root>
);

/**
 * Always last, in every menu: does what P does. It joins the menu's last
 * group, of general items like the sidebar or more preferences, so menus end
 * with one.
 */
const PreferencesItem = () => {
  const setActiveModal = useModalStore((state) => state.setActiveModal);

  return (
    <MenuItem
      icon={GearSixIcon}
      hotkey={hotkeys.p}
      onClick={() => setActiveModal(Modals.settings)}
    >
      Edit preferences
    </MenuItem>
  );
};

const labelClass = "px-3 pt-1.5 pb-1 text-xs font-medium text-gray-500";

/** Whether a section is folded away, remembered across sessions, by its name. */
const useSection = (label: string, isCollapsedByDefault: boolean) => {
  const isCollapsed = useMenuSectionStore(
    (state) => state.collapsed[label] ?? isCollapsedByDefault,
  );
  const setCollapsed = useMenuSectionStore((state) => state.setCollapsed);

  return { isCollapsed, toggle: () => setCollapsed(label, !isCollapsed) };
};

/** A section's heading, which folds it away or back out. */
const SectionHeading = ({
  label,
  isCollapsed,
  onToggle,
}: {
  label: string;
  isCollapsed: boolean;
  onToggle: () => void;
}) => (
  <BaseMenu.Item
    closeOnClick={false}
    aria-expanded={!isCollapsed}
    onClick={onToggle}
    className={cn(
      labelClass,
      "flex cursor-pointer items-center justify-between gap-2 rounded-lg outline-hidden select-none data-highlighted:bg-black/5 data-highlighted:text-gray-700",
    )}
  >
    {label}
    <CaretDownIcon
      weight="bold"
      className={cn(
        "size-3 duration-300 ease-in-out",
        isCollapsed && "-rotate-90",
      )}
    />
  </BaseMenu.Item>
);

/** Folds its contents in and out, like the other panels that grow and shrink. */
const Fold = ({
  isCollapsed,
  children,
}: {
  isCollapsed: boolean;
  children: ReactNode;
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence initial={false}>
      {!isCollapsed && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.3,
            ease: "easeInOut",
          }}
          className="overflow-hidden"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/** Items under a small heading, which can fold them away. */
export const MenuGroup = ({
  label,
  isCollapsible = false,
  isCollapsedByDefault = false,
  children,
}: {
  label: string;
  /** For a long list that's easy to do without, like what's shown where. */
  isCollapsible?: boolean;
  /** Folded until someone unfolds it. */
  isCollapsedByDefault?: boolean;
  children: ReactNode;
}) => {
  const { isCollapsed, toggle } = useSection(label, isCollapsedByDefault);

  if (!isCollapsible) {
    return (
      <BaseMenu.Group>
        <BaseMenu.GroupLabel className={labelClass}>
          {label}
        </BaseMenu.GroupLabel>
        {children}
      </BaseMenu.Group>
    );
  }

  return (
    <BaseMenu.Group>
      <SectionHeading
        label={label}
        isCollapsed={isCollapsed}
        onToggle={toggle}
      />
      <Fold isCollapsed={isCollapsed}>{children}</Fold>
    </BaseMenu.Group>
  );
};

export const MenuSeparator = () => (
  <BaseMenu.Separator className="my-1 border-t border-black/10" />
);

/** The key that does the same from anywhere, at the end of an item. */
export const MenuHotkey = ({ hotkey }: { hotkey: Hotkeys }) => (
  // Cancels the key's own side margin, so it ends where the item's contents do.
  <span className="-mr-0.5 ml-auto pl-4">
    <Kbd hint={false}>{hotkeyDescriptions[hotkey].keyDisplay}</Kbd>
  </span>
);

type ItemProps = Omit<ComponentProps<typeof BaseMenu.Item>, "className"> & {
  icon: Icon;
  hotkey?: Hotkeys;
};

export const MenuItem = ({
  icon: ItemIcon,
  hotkey,
  children,
  ...props
}: ItemProps) => (
  <BaseMenu.Item className={itemClass} aria-keyshortcuts={hotkey} {...props}>
    <ItemIcon className="size-4" />
    {children}
    {hotkey && <MenuHotkey hotkey={hotkey} />}
  </BaseMenu.Item>
);

/** Stays open when clicked, so several can be changed in a row. */
export const MenuCheckbox = ({
  checked,
  onCheckedChange,
  children,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  children: ReactNode;
}) => (
  <BaseMenu.CheckboxItem
    className={itemClass}
    checked={checked}
    onCheckedChange={onCheckedChange}
  >
    <span className="w-4">
      <BaseMenu.CheckboxItemIndicator>
        <CheckIcon className="size-4" />
      </BaseMenu.CheckboxItemIndicator>
    </span>
    {children}
  </BaseMenu.CheckboxItem>
);

export type Option<T> = { value: T; label: string; icon?: ReactNode };

/** One of a few choices, under a heading. Stays open when one is picked. */
export const MenuRadio = <T,>({
  label,
  value,
  options,
  onValueChange,
}: {
  label: string;
  value: T;
  options: Option<T>[];
  onValueChange: (value: T) => void;
}) => (
  <BaseMenu.RadioGroup value={value} onValueChange={onValueChange}>
    <BaseMenu.GroupLabel className={labelClass}>{label}</BaseMenu.GroupLabel>
    {options.map((option) => (
      <BaseMenu.RadioItem
        key={String(option.value)}
        value={option.value}
        className={itemClass}
      >
        <span className="w-4">
          <BaseMenu.RadioItemIndicator>
            <CheckIcon className="size-4" />
          </BaseMenu.RadioItemIndicator>
        </span>
        {option.icon}
        {option.label}
      </BaseMenu.RadioItem>
    ))}
  </BaseMenu.RadioGroup>
);

export default ContextMenu;
