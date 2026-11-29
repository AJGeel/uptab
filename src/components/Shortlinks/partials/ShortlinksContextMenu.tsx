import {
  ArrowSquareOutIcon,
  CopyIcon,
  EyeSlashIcon,
  PencilSimpleIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useQueryClient } from "@tanstack/react-query";
import { ComponentProps, useState } from "react";
import { tabs } from "webextension-polyfill";

import { SHORTLINK_QUERY_KEY } from "@/src/hooks/queries/useShortlinks";
import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import { useShortlinkStore } from "@/src/hooks/stores/useShortlinkStore";
import { useSettings } from "@/src/hooks/useSettings";
import { useShortlinkToast } from "@/src/hooks/useShortlinkToast";
import { deleteShortlink, Shortlink } from "@/src/services/shortlinks";
import { withRestored } from "@/src/services/shortlinks/restoreShortlinks";
import { safeHref } from "@/src/utils";

import ColumnBlocks from "../../ui/ColumnBlocks";
import ContextMenu, {
  MenuGroup,
  MenuItem,
  MenuRadio,
  MenuSeparator,
} from "../../ui/ContextMenu";
import { toast } from "../../ui/toast";

const COLUMNS = [
  { value: 1, label: "One column" },
  { value: 2, label: "Two columns" },
  { value: 3, label: "Three columns" },
] as const;

type Props = Omit<ComponentProps<"div">, "onContextMenu"> & {
  shortlinks: Shortlink[];
};

/**
 * Right-click menu for the shortlinks area: the shortlink settings, and actions
 * for the link that was clicked, which stand in for the browser's link menu.
 */
const ShortlinksContextMenu = ({ shortlinks, children, ...props }: Props) => {
  const queryClient = useQueryClient();
  const shortlinkToast = useShortlinkToast();
  const {
    data: settings,
    updateSettings,
    toggleSidebarSetting,
  } = useSettings();
  const setActiveModal = useModalStore((state) => state.setActiveModal);
  const setSelectedShortlink = useShortlinkStore((state) => state.setSelected);

  const [target, setTarget] = useState<Shortlink>();
  const targetHref = safeHref(target?.url);

  const remove = async (link: Shortlink) => {
    const index = shortlinks.findIndex((item) => item.id === link.id);

    await deleteShortlink(link.id);
    await queryClient.invalidateQueries({ queryKey: SHORTLINK_QUERY_KEY });
    shortlinkToast("Link deleted", (list) => withRestored(list, link, index));
  };

  const menu = (
    <>
      {target && (
        <>
          <MenuGroup label="This shortlink">
            <MenuItem
              icon={ArrowSquareOutIcon}
              disabled={!targetHref}
              onClick={() => {
                if (targetHref) {
                  void tabs.create({ url: targetHref });
                }
              }}
            >
              Open in new tab
            </MenuItem>
            <MenuItem
              icon={CopyIcon}
              onClick={async () => {
                await navigator.clipboard.writeText(target.url);
                toast("Link copied");
              }}
            >
              Copy link
            </MenuItem>
            <MenuItem
              icon={PencilSimpleIcon}
              onClick={() => {
                setSelectedShortlink(target);
                setActiveModal(Modals.shortlink);
              }}
            >
              Edit link
            </MenuItem>
            <MenuItem icon={TrashIcon} onClick={() => void remove(target)}>
              Delete link
            </MenuItem>
          </MenuGroup>
          <MenuSeparator />
        </>
      )}

      <MenuRadio
        label="Columns"
        value={settings?.sidebar.shortlinkColumns ?? 2}
        options={COLUMNS.map((option) => ({
          ...option,
          icon: <ColumnBlocks columns={option.value} className="h-4 w-5" />,
        }))}
        onValueChange={(value) => {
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
      />

      <MenuSeparator />

      <MenuItem
        icon={EyeSlashIcon}
        onClick={() =>
          void toggleSidebarSetting("showShortlinks", "Shortlinks hidden")
        }
      >
        Hide shortlinks
      </MenuItem>
    </>
  );

  return (
    <ContextMenu
      {...props}
      menu={menu}
      onOpen={(element) => {
        const id = element
          .closest("[data-shortlink-id]")
          ?.getAttribute("data-shortlink-id");
        setTarget(shortlinks.find((item) => item.id === id));
      }}
    >
      {children}
    </ContextMenu>
  );
};

export default ShortlinksContextMenu;
