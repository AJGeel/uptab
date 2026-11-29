import { ContextMenu } from "@base-ui/react/context-menu";
import {
  ArrowSquareOutIcon,
  CheckIcon,
  CopyIcon,
  EyeSlashIcon,
  PencilSimpleIcon,
} from "@phosphor-icons/react";
import { ComponentProps, useState } from "react";
import { tabs } from "webextension-polyfill";

import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import { useShortlinkStore } from "@/src/hooks/stores/useShortlinkStore";
import { useSettings } from "@/src/hooks/useSettings";
import { Shortlink } from "@/src/services/shortlinks";
import { safeHref } from "@/src/utils";

import ColumnBlocks from "../../ui/ColumnBlocks";
import { toast } from "../../ui/toast";

const COLUMNS = [
  { value: 1, label: "One column" },
  { value: 2, label: "Two columns" },
  { value: 3, label: "Three columns" },
] as const;

const itemClass =
  "flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm outline-hidden select-none data-disabled:cursor-default data-disabled:opacity-50 data-highlighted:bg-sky-500/10 data-highlighted:text-sky-800 dark:data-highlighted:bg-sky-500/25 dark:data-highlighted:text-sky-300";

const separatorClass = "my-1 border-t border-black/10";

type Props = ComponentProps<"div"> & {
  shortlinks: Shortlink[];
};

/**
 * Right-click menu for the shortlinks area: the shortlink settings, and actions
 * for the link that was clicked, which stand in for the browser's link menu.
 */
const ShortlinksContextMenu = ({ shortlinks, children, ...props }: Props) => {
  const {
    data: settings,
    updateSettings,
    toggleSidebarSetting,
  } = useSettings();
  const setActiveModal = useModalStore((state) => state.setActiveModal);
  const setSelectedShortlink = useShortlinkStore((state) => state.setSelected);

  const [target, setTarget] = useState<Shortlink>();
  const targetHref = safeHref(target?.url);

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger
        {...props}
        onContextMenu={(event) => {
          const id = (event.target as Element)
            .closest("[data-shortlink-id]")
            ?.getAttribute("data-shortlink-id");
          setTarget(shortlinks.find((item) => item.id === id));
        }}
      >
        {children}
      </ContextMenu.Trigger>

      <ContextMenu.Portal>
        <ContextMenu.Positioner className="z-50">
          <ContextMenu.Popup className="min-w-52 rounded-xl border bg-surface p-1 text-black shadow-lg outline-hidden transition-opacity duration-150 ease-out data-ending-style:opacity-0 data-starting-style:opacity-0">
            {target && (
              <>
                <ContextMenu.Item
                  className={itemClass}
                  onClick={() => {
                    setSelectedShortlink(target);
                    setActiveModal(Modals.shortlink);
                  }}
                >
                  <PencilSimpleIcon className="size-4" />
                  Edit link
                </ContextMenu.Item>
                <ContextMenu.Item
                  className={itemClass}
                  disabled={!targetHref}
                  onClick={() => {
                    if (targetHref) {
                      void tabs.create({ url: targetHref });
                    }
                  }}
                >
                  <ArrowSquareOutIcon className="size-4" />
                  Open in new tab
                </ContextMenu.Item>
                <ContextMenu.Item
                  className={itemClass}
                  onClick={async () => {
                    await navigator.clipboard.writeText(target.url);
                    toast("Link copied");
                  }}
                >
                  <CopyIcon className="size-4" />
                  Copy link
                </ContextMenu.Item>
                <ContextMenu.Separator className={separatorClass} />
              </>
            )}

            <ContextMenu.RadioGroup
              value={settings?.sidebar.shortlinkColumns ?? 2}
              onValueChange={(value: 1 | 2 | 3) => {
                if (settings) {
                  void updateSettings(
                    {
                      ...settings,
                      sidebar: { ...settings.sidebar, shortlinkColumns: value },
                    },
                    `Shortlinks: ${COLUMNS[value - 1].label}`,
                  );
                }
              }}
            >
              <ContextMenu.GroupLabel className="px-3 pt-1.5 pb-1 text-xs font-medium text-gray-500">
                Columns
              </ContextMenu.GroupLabel>
              {COLUMNS.map((option) => (
                <ContextMenu.RadioItem
                  key={option.value}
                  value={option.value}
                  className={itemClass}
                >
                  <span className="w-4">
                    <ContextMenu.RadioItemIndicator>
                      <CheckIcon className="size-4" />
                    </ContextMenu.RadioItemIndicator>
                  </span>
                  <ColumnBlocks columns={option.value} className="h-4 w-5" />
                  {option.label}
                </ContextMenu.RadioItem>
              ))}
            </ContextMenu.RadioGroup>

            <ContextMenu.Separator className={separatorClass} />

            <ContextMenu.Item
              className={itemClass}
              onClick={() =>
                void toggleSidebarSetting("showShortlinks", "Shortlinks hidden")
              }
            >
              <EyeSlashIcon className="size-4" />
              Hide shortlinks
            </ContextMenu.Item>
          </ContextMenu.Popup>
        </ContextMenu.Positioner>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
};

export default ShortlinksContextMenu;
