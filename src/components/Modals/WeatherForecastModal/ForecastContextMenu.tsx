import { ArrowClockwiseIcon, GearSixIcon } from "@phosphor-icons/react";
import { ReactNode } from "react";

import { useLocationAndWeather } from "@/src/hooks/queries/useLocationAndWeather";
import { useModalStore } from "@/src/hooks/stores/useModalStore";
import { useSettings } from "@/src/hooks/useSettings";
import { setActiveLocation } from "@/src/services/location/savedLocations";

import ContextMenu, {
  MenuItem,
  MenuRadio,
  MenuSeparator,
} from "../../ui/ContextMenu";
import MenuToggle from "../../ui/MenuToggle";
import { settingEntries } from "../SettingsModal/settingEntries";
import { SegmentedEntry } from "../SettingsModal/settingsRegistry";
import { optionLabel, toastTitleOf } from "../SettingsModal/settingsTypes";

type Props = {
  /** The preferences that shape the forecast, each on a line of its own. */
  settingIds: string[];
  children: ReactNode;
};

/** Right-click menu for the forecast: its preferences, and where it's for. */
const ForecastContextMenu = ({ settingIds, children }: Props) => {
  const { data: settings, updateSettings, setLocationSettings } = useSettings();
  const { status, retryWeather } = useLocationAndWeather();
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );

  if (!settings) {
    return children;
  }

  const entries = settingIds
    .map((id) => settingEntries.find((entry) => entry.id === id))
    .filter((entry): entry is SegmentedEntry => entry?.kind === "segmented");

  const { location } = settings;
  const places = [
    { value: "gps", label: "Current location" },
    ...location.saved.map(({ id, label }) => ({ value: id, label })),
  ];

  const menu = (
    <>
      <MenuItem icon={ArrowClockwiseIcon} onClick={() => void retryWeather()}>
        {status === "weatherError" ? "Try again" : "Refresh"}
      </MenuItem>

      {/* Only worth a choice when there's more than the current location. */}
      {location.saved.length > 0 && (
        <>
          <MenuSeparator />
          <MenuRadio
            label="Location"
            value={location.active}
            options={places}
            onValueChange={(value) =>
              setLocationSettings(
                setActiveLocation(location, value),
                `Location: ${places.find((place) => place.value === value)?.label}`,
              )
            }
          />
        </>
      )}

      <MenuSeparator />
      {entries.map((entry) => (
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
      ))}

      <MenuSeparator />
      <MenuItem
        icon={GearSixIcon}
        onClick={() => openSettingsSection("weather")}
      >
        Weather preferences
      </MenuItem>
    </>
  );

  return <ContextMenu menu={menu}>{children}</ContextMenu>;
};

export default ForecastContextMenu;
