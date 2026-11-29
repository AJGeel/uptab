import { ContextMenu as BaseMenu } from "@base-ui/react/context-menu";
import { CheckIcon, Icon } from "@phosphor-icons/react";
import { ComponentProps, ReactNode } from "react";

import { isEditableElement } from "@/src/hooks/useKeyPress";

const itemClass =
  "flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-hidden select-none data-disabled:cursor-default data-disabled:opacity-50 data-highlighted:bg-sky-500/10 data-highlighted:text-sky-800 dark:data-highlighted:bg-sky-500/25 dark:data-highlighted:text-sky-300";

type Props = Omit<ComponentProps<"div">, "onContextMenu"> & {
  /** The menu's contents, made when it opens. */
  menu: ReactNode;
  /** Gets what was right-clicked, before the menu shows. False: nothing to show. */
  onOpen?: (target: Element) => boolean | void;
};

/**
 * A right-click menu for the area it wraps. Inside another, only the innermost
 * opens. Text fields keep the browser's own menu, for pasting.
 */
const ContextMenu = ({ menu, onOpen, children, ...props }: Props) => (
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
        }
      }}
    >
      {children}
    </BaseMenu.Trigger>

    <BaseMenu.Portal>
      <BaseMenu.Positioner className="z-50">
        <BaseMenu.Popup className="min-w-52 rounded-xl border bg-surface p-1 text-black shadow-lg outline-hidden transition-opacity duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0">
          {menu}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  </BaseMenu.Root>
);

const Label = ({ children }: { children: ReactNode }) => (
  <BaseMenu.GroupLabel className="px-3 pt-1.5 pb-1 text-xs font-medium text-gray-500">
    {children}
  </BaseMenu.GroupLabel>
);

/** Items under a small heading. */
export const MenuGroup = ({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) => (
  <BaseMenu.Group>
    <Label>{label}</Label>
    {children}
  </BaseMenu.Group>
);

export const MenuSeparator = () => (
  <BaseMenu.Separator className="my-1 border-t border-black/10" />
);

type ItemProps = Omit<ComponentProps<typeof BaseMenu.Item>, "className"> & {
  icon: Icon;
};

export const MenuItem = ({ icon: ItemIcon, children, ...props }: ItemProps) => (
  <BaseMenu.Item className={itemClass} {...props}>
    <ItemIcon className="size-4" />
    {children}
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

type Option<T> = { value: T; label: string; icon?: ReactNode };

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
    <Label>{label}</Label>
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

/** A few short choices, side by side on one line, after its label. */
export const MenuToggle = <T,>({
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
  <BaseMenu.RadioGroup
    value={value}
    onValueChange={onValueChange}
    className="flex items-center justify-between gap-4 py-1 pr-1 pl-3 text-sm"
  >
    {label}
    <span className="flex rounded-lg bg-black/5 p-0.5">
      {options.map((option) => (
        <BaseMenu.RadioItem
          key={String(option.value)}
          value={option.value}
          className="cursor-pointer rounded-md px-2.5 py-1 text-xs outline-hidden select-none data-checked:bg-surface data-checked:font-medium data-checked:shadow-xs data-highlighted:text-sky-800 dark:data-highlighted:text-sky-300"
        >
          {option.label}
        </BaseMenu.RadioItem>
      ))}
    </span>
  </BaseMenu.RadioGroup>
);

export default ContextMenu;
