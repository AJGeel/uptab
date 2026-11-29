import {
  ArrowClockwiseIcon,
  ChartLineIcon,
  CrosshairIcon,
  EyeSlashIcon,
  MapPinIcon,
} from "@phosphor-icons/react";
import { ComponentProps } from "react";

import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import { useSettings } from "@/src/hooks/useSettings";
import { setActiveLocation } from "@/src/services/location/savedLocations";
import { TemperatureUnit } from "@/src/services/settings/types";

import ContextMenu, {
  MenuGroup,
  MenuItem,
  MenuRadio,
  MenuSeparator,
} from "../../ui/ContextMenu";
import MenuToggle from "../../ui/MenuToggle";

const UNITS: { value: TemperatureUnit; label: string }[] = [
  { value: "celsius", label: "°C" },
  { value: "fahrenheit", label: "°F" },
];

type Props = Omit<ComponentProps<"div">, "onContextMenu"> & {
  status: "loading" | "ready" | "locationError" | "weatherError";
  isSidebar?: boolean;
  onRetry: () => void;
  onRequestLocation: () => void;
};

/** Right-click menu for the weather, with what fits the state it's in. */
const WeatherContextMenu = ({
  status,
  isSidebar,
  onRetry,
  onRequestLocation,
  children,
  ...props
}: Props) => {
  const {
    data: settings,
    updateSettings,
    setLocationSettings,
    toggleSidebarSetting,
  } = useSettings();
  const setActiveModal = useModalStore((state) => state.setActiveModal);
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );

  if (!settings) {
    return <div {...props}>{children}</div>;
  }

  const { location } = settings;
  const places = [
    { value: "gps", label: "Current location" },
    ...location.saved.map(({ id, label }) => ({ value: id, label })),
  ];

  const hide = () =>
    isSidebar
      ? toggleSidebarSetting("showInfoWidget", "Weather & date hidden")
      : updateSettings(
          {
            ...settings,
            homescreen: { ...settings.homescreen, showInfoWidget: false },
          },
          "Weather & date hidden",
        );

  const menu = (
    <>
      <MenuGroup label="Weather">
        {status === "ready" && (
          <MenuItem
            icon={ChartLineIcon}
            onClick={() => setActiveModal(Modals.weather_forecast)}
          >
            See forecast
          </MenuItem>
        )}
        {(status === "ready" || status === "weatherError") && (
          <MenuItem icon={ArrowClockwiseIcon} onClick={onRetry}>
            {status === "ready" ? "Refresh" : "Try again"}
          </MenuItem>
        )}
        {status === "locationError" && (
          <MenuItem icon={CrosshairIcon} onClick={onRequestLocation}>
            Use current location
          </MenuItem>
        )}
        <MenuItem
          icon={MapPinIcon}
          onClick={() => openSettingsSection("location", "citySearch")}
        >
          {location.saved.length > 0 ? "Manage locations" : "Add a location"}
        </MenuItem>
      </MenuGroup>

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
      <MenuToggle
        label="Temperature"
        value={settings.units.temperature}
        options={UNITS}
        onValueChange={(temperature) =>
          updateSettings(
            { ...settings, units: { ...settings.units, temperature } },
            `Temperature: ${UNITS.find((unit) => unit.value === temperature)?.label}`,
          )
        }
      />

      <MenuSeparator />
      <MenuItem icon={EyeSlashIcon} onClick={() => void hide()}>
        Hide weather & date
      </MenuItem>
    </>
  );

  return (
    <ContextMenu {...props} menu={menu}>
      {children}
    </ContextMenu>
  );
};

export default WeatherContextMenu;
