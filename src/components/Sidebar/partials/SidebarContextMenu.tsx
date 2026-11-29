import { GearSixIcon, SidebarSimpleIcon } from "@phosphor-icons/react";
import { ComponentProps } from "react";

import { useModalStore } from "@/src/hooks/stores/useModalStore";
import { useSettings } from "@/src/hooks/useSettings";
import { hotkeys } from "@/src/services/hotkeys/hotkeys";
import { SidebarSettings } from "@/src/services/settings/types";

import ContextMenu, {
  MenuCheckbox,
  MenuGroup,
  MenuItem,
  MenuSeparator,
} from "../../ui/ContextMenu";

/** The parts of the sidebar that can be hidden, in the order they show. */
const PARTS: { key: keyof SidebarSettings; label: string }[] = [
  { key: "showInfoWidget", label: "Weather & date" },
  { key: "showShortlinks", label: "Shortlinks" },
  { key: "showBookmarks", label: "Bookmarks" },
  { key: "showUpdates", label: "Update news" },
  { key: "showFeedbackPrompt", label: "Feedback link" },
];

type Props = Omit<ComponentProps<"div">, "onContextMenu"> & {
  onClose: () => void;
};

/** Right-click menu for the sidebar, around its own parts' menus. */
const SidebarContextMenu = ({ onClose, children, ...props }: Props) => {
  const { data: settings, toggleSidebarSetting } = useSettings();
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );

  const menu = (
    <>
      <MenuGroup label="Show in sidebar" isCollapsible>
        {PARTS.map(({ key, label }) => (
          <MenuCheckbox
            key={key}
            checked={!!settings?.sidebar[key]}
            onCheckedChange={(checked) =>
              void toggleSidebarSetting(
                key,
                `${label} ${checked ? "on" : "off"}`,
              )
            }
          >
            {label}
          </MenuCheckbox>
        ))}
      </MenuGroup>
      <MenuSeparator />
      <MenuItem
        icon={SidebarSimpleIcon}
        hotkey={hotkeys.backslash}
        onClick={onClose}
      >
        Close sidebar
      </MenuItem>
      <MenuItem
        icon={GearSixIcon}
        onClick={() => openSettingsSection("sidebar")}
      >
        Sidebar preferences
      </MenuItem>
    </>
  );

  return (
    <ContextMenu {...props} menu={menu}>
      {children}
    </ContextMenu>
  );
};

export default SidebarContextMenu;
