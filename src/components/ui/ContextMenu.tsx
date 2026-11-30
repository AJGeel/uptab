import {
  ComponentProps,
  ComponentType,
  createElement,
  ReactNode,
  useEffect,
  useState,
} from "react";

import { isEditableElement } from "@/src/hooks/useKeyPress";
import { completeTip } from "@/src/services/tips/completeTip";

export const itemClass =
  "flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-hidden select-none data-disabled:cursor-default data-disabled:opacity-50 data-highlighted:bg-sky-500/10 data-highlighted:text-sky-800 dark:data-highlighted:bg-sky-500/25 dark:data-highlighted:text-sky-300";

export type Option<T> = { value: T; label: string; icon?: ReactNode };

/*
 * The menus load after the page: on the first right-click, or once the page is
 * idle. Only types come from them here, so they stay out of the first load.
 */
type Parts = typeof import("./ContextMenuParts");

let parts: Parts | undefined;
let loading: Promise<Parts> | undefined;

const loadParts = () =>
  (loading ??= import("./ContextMenuParts").then((module) => (parts = module)));

/**
 * Stands in for one of the menu's parts. They only show inside an open menu,
 * which waits for them to load.
 */
const forward = <Name extends Exclude<keyof Parts, "MenuPopup">>(name: Name) =>
  ((props: object) => {
    if (!parts) {
      throw new Error("A menu item showed before the menus loaded.");
    }

    return createElement(parts[name] as ComponentType<object>, props);
  }) as Parts[Name];

export const MenuGroup = forward("MenuGroup");
export const MenuSeparator = forward("MenuSeparator");
export const MenuItem = forward("MenuItem");
export const MenuCheckbox = forward("MenuCheckbox");
export const MenuRadio = forward("MenuRadio");
export const MenuStepper = forward("MenuStepper");
export const MenuSwatches = forward("MenuSwatches");
export const MenuToggle = forward("MenuToggle");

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
}: Props) => {
  // Kept once opened, so the menu can fade out as it closes.
  const [shown, setShown] = useState<{
    open: boolean;
    point: { x: number; y: number };
  }>();

  useEffect(() => {
    const id = requestIdleCallback(() => void loadParts());
    return () => cancelIdleCallback(id);
  }, []);

  return (
    <div
      {...props}
      onContextMenu={(event) => {
        // From a portal, like a modal opened from in here: not part of this area.
        if (!event.currentTarget.contains(event.target as Node)) {
          return;
        }

        if (isEditableElement(event.target)) {
          // Not on to the menus around it, nor to the one that blocks the browser's.
          event.stopPropagation();
          return;
        }

        // Nothing to show here: on to the menu around it.
        if (onOpen?.(event.target as Element) === false) {
          return;
        }

        event.preventDefault();
        event.stopPropagation();
        const point = { x: event.clientX, y: event.clientY };
        void loadParts().then(() => setShown({ open: true, point }));
        completeTip("rightClick");
      }}
    >
      {children}
      {shown && parts && (
        <parts.MenuPopup
          open={shown.open}
          point={shown.point}
          onOpenChange={(open) =>
            setShown((current) => current && { ...current, open })
          }
          menu={menu}
          withPreferences={withPreferences}
        />
      )}
    </div>
  );
};

export default ContextMenu;
