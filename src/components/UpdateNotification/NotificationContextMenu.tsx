import { GearSixIcon } from "@phosphor-icons/react";
import { ReactNode } from "react";

import { useModalStore } from "@/src/hooks/stores/useModalStore";
import { useSettings } from "@/src/hooks/useSettings";

import { settingEntries } from "../Modals/SettingsModal/settingEntries";
import { UPDATES_AND_TIPS } from "../Modals/SettingsModal/settingEntriesGeneral";
import {
  optionLabel,
  SettingEntry,
  toastTitleOf,
} from "../Modals/SettingsModal/settingsTypes";
import ContextMenu, {
  MenuCheckbox,
  MenuGroup,
  MenuItem,
  MenuSeparator,
} from "../ui/ContextMenu";
import MenuToggle from "../ui/MenuToggle";

/** The same as in preferences, so the two can't drift apart. */
const entries = settingEntries.filter(
  (entry: SettingEntry) => entry.group === UPDATES_AND_TIPS,
);

/** Right-click menu for the notifications: which ones you get. */
const NotificationContextMenu = ({ children }: { children: ReactNode }) => {
  const { data: settings, updateSettings } = useSettings();
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );

  if (!settings) {
    return children;
  }

  const menu = (
    <>
      <MenuGroup label={UPDATES_AND_TIPS}>
        {entries.map((entry) => {
          if (entry.kind === "switch") {
            return (
              <MenuCheckbox
                key={entry.id}
                checked={entry.get(settings)}
                onCheckedChange={(to) => {
                  if (!entry.confirmChange) {
                    updateSettings(
                      entry.set(settings, to),
                      `${toastTitleOf(entry)} ${to ? "on" : "off"}`,
                    );
                    return;
                  }

                  // Asks the browser first, as in preferences, and isn't undone.
                  void entry.confirmChange(to).then((isConfirmed) => {
                    if (isConfirmed) {
                      updateSettings(entry.set(settings, to));
                    }
                  });
                }}
              >
                {entry.title}
              </MenuCheckbox>
            );
          }

          return (
            entry.kind === "segmented" && (
              <MenuToggle
                key={entry.id}
                label={toastTitleOf(entry)}
                value={entry.get(settings)}
                options={entry.options}
                onValueChange={(value) =>
                  updateSettings(
                    entry.set(settings, value),
                    optionLabel(entry, value),
                  )
                }
              />
            )
          );
        })}
      </MenuGroup>
      <MenuSeparator />
      <MenuItem
        icon={GearSixIcon}
        onClick={() => openSettingsSection("appearance", "updateNews")}
      >
        Updates & tips preferences
      </MenuItem>
    </>
  );

  return <ContextMenu menu={menu}>{children}</ContextMenu>;
};

export default NotificationContextMenu;
