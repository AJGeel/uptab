import {
  ArrowClockwiseIcon,
  CalendarDotsIcon,
  EyeSlashIcon,
  GearSixIcon,
  PlugsConnectedIcon,
} from "@phosphor-icons/react";
import { ComponentProps } from "react";

import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import { useSettings } from "@/src/hooks/useSettings";
import { CalendarStatus } from "@/src/services/calendar/calendarStatus";
import { TimeFormat } from "@/src/services/settings/types";

import ContextMenu, {
  MenuCheckbox,
  MenuGroup,
  MenuItem,
  MenuSeparator,
} from "../../ui/ContextMenu";
import MenuToggle from "../../ui/MenuToggle";

const TIME_FORMATS: { value: TimeFormat; label: string }[] = [
  { value: "24h", label: "24-hour" },
  { value: "12h", label: "12-hour" },
];

type Props = Omit<ComponentProps<"div">, "onContextMenu"> & {
  status: CalendarStatus;
  isSidebar?: boolean;
  onOpenAgenda: () => void;
  onRefresh: () => void;
};

/** Right-click menu for the date and calendar, with what fits the state it's in. */
const CalendarContextMenu = ({
  status,
  isSidebar,
  onOpenAgenda,
  onRefresh,
  children,
  ...props
}: Props) => {
  const {
    data: settings,
    updateSettings,
    setShowCalendarPrompt,
  } = useSettings();
  const openModal = useModalStore((state) => state.openModal);
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );

  if (!settings) {
    return <div {...props}>{children}</div>;
  }

  const { calendar } = settings;
  const hasEvents = status === "ready" || status === "stale";
  // The sidebar and the homescreen each have their own setting.
  const placeKey = isSidebar ? "showInSidebar" : "showOnHomescreen";

  const setCalendar = (changes: Partial<typeof calendar>, label: string) =>
    updateSettings(
      { ...settings, calendar: { ...calendar, ...changes } },
      label,
    );

  const menu = (
    <>
      <MenuGroup label="Calendar">
        {status === "notConnected" && (
          <MenuItem
            icon={PlugsConnectedIcon}
            onClick={() => openModal(Modals.calendarConnect)}
          >
            Connect calendar
          </MenuItem>
        )}
        {status === "notConnected" && calendar.showConnectPrompt && (
          <MenuItem
            icon={EyeSlashIcon}
            onClick={() => void setShowCalendarPrompt(false, "Prompt hidden")}
          >
            Don&apos;t show this
          </MenuItem>
        )}
        {status === "reconnect" && (
          <MenuItem
            icon={PlugsConnectedIcon}
            onClick={() => openModal(Modals.calendarConnect)}
          >
            Reconnect
          </MenuItem>
        )}
        {hasEvents && (
          <MenuItem icon={CalendarDotsIcon} onClick={onOpenAgenda}>
            See today&apos;s events
          </MenuItem>
        )}
        {(hasEvents || status === "unavailable") && (
          <MenuItem icon={ArrowClockwiseIcon} onClick={onRefresh}>
            {status === "unavailable" ? "Try again" : "Refresh"}
          </MenuItem>
        )}
        {status !== "notConnected" && (
          <>
            <MenuCheckbox
              checked={calendar[placeKey]}
              onCheckedChange={(checked) =>
                void setCalendar(
                  { [placeKey]: checked },
                  `Events here ${checked ? "on" : "off"}`,
                )
              }
            >
              Show events here
            </MenuCheckbox>
            <MenuCheckbox
              checked={calendar.showJoinButton}
              onCheckedChange={(checked) =>
                void setCalendar(
                  { showJoinButton: checked },
                  `Join button ${checked ? "on" : "off"}`,
                )
              }
            >
              Join button
            </MenuCheckbox>
          </>
        )}
      </MenuGroup>

      <MenuSeparator />
      <MenuToggle
        label="Time"
        value={settings.dateTime.timeFormat}
        options={TIME_FORMATS}
        onValueChange={(timeFormat) =>
          updateSettings(
            { ...settings, dateTime: { ...settings.dateTime, timeFormat } },
            `Time: ${TIME_FORMATS.find((format) => format.value === timeFormat)?.label}`,
          )
        }
      />

      <MenuSeparator />
      <MenuItem
        icon={GearSixIcon}
        onClick={() => openSettingsSection("calendar", "calendar")}
      >
        Calendar preferences
      </MenuItem>
    </>
  );

  return (
    <ContextMenu {...props} menu={menu}>
      {children}
    </ContextMenu>
  );
};

export default CalendarContextMenu;
