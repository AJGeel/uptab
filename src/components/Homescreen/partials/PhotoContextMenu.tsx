import {
  EyeSlashIcon,
  ImagesIcon,
  PaletteIcon,
  SidebarSimpleIcon,
} from "@phosphor-icons/react";
import { ComponentProps } from "react";

import { useBackgroundCatalogue } from "@/src/hooks/queries/useBackgroundCatalogue";
import { useEggStore } from "@/src/hooks/stores/useEggStore";
import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import { useSettings } from "@/src/hooks/useSettings";
import { getEnabledThemes } from "@/src/services/backgrounds/pickDailyImage";
import { hotkeys } from "@/src/services/hotkeys/hotkeys";
import { ACCENTS } from "@/src/services/settings/accents";
import { THEMES } from "@/src/services/settings/theme";
import { HomescreenSettings } from "@/src/services/settings/types";

import ContextMenu, {
  MenuCheckbox,
  MenuGroup,
  MenuItem,
  MenuSeparator,
  MenuToggle,
} from "../../ui/ContextMenu";
import MenuStepper from "../../ui/MenuStepper";
import MenuSwatches from "../../ui/MenuSwatches";

const THEME_OPTIONS = THEMES.map(({ id, label }) => ({ value: id, label }));

const SWATCHES = ACCENTS.map(({ id, label, swatch, checkColor }) => ({
  value: id,
  label,
  color: swatch,
  checkColor,
}));

/** What can be shown on the homescreen, in the order it shows. */
const PARTS: { key: keyof HomescreenSettings; label: string }[] = [
  { key: "showInfoWidget", label: "Weather & date" },
  { key: "showPhotoCredit", label: "Photo credit" },
  { key: "showBackgroundsButton", label: "Backgrounds button" },
  { key: "showPreferencesButton", label: "Preferences button" },
];

type Props = Omit<ComponentProps<"div">, "onContextMenu"> & {
  /** The photo's theme, when it's known. */
  photoTheme?: string;
  onBrowse: (step: number) => void;
};

/** Right-click menu for the photo, and the homescreen around the widgets. */
const PhotoContextMenu = ({
  photoTheme,
  onBrowse,
  children,
  ...props
}: Props) => {
  const {
    data: settings,
    updateSettings,
    setBackgroundSettings,
    setSidebarOpen,
  } = useSettings();
  const { catalogue } = useBackgroundCatalogue();
  const setActiveModal = useModalStore((state) => state.setActiveModal);
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );
  // An easter egg has the photo: the photo items show it instead.
  const isEgg = !!useEggStore((state) => state.activeEgg);
  const onShowEgg = () => setActiveModal(Modals.easterEgg);

  if (!settings) {
    return (
      <div {...props} className="flex flex-1">
        {children}
      </div>
    );
  }

  const { backgrounds, homescreen, appearance } = settings;
  const enabled = catalogue
    ? getEnabledThemes(catalogue, backgrounds.themes, backgrounds.knownThemes)
    : [];
  const theme = !isEgg ? photoTheme : undefined;
  const themeName = catalogue?.themes.find(({ id }) => id === theme)?.name;
  // The last theme that's on stays on, as in the picker.
  const canTurnOff = !!themeName && enabled.length > 1;

  const menu = (
    <>
      {/* The photo first, like the buttons on the homescreen. */}
      <MenuStepper
        icon={ImagesIcon}
        label="Backgrounds"
        previousLabel="Previous photo"
        nextLabel="Next photo"
        keepsOpen={!isEgg}
        hotkey={hotkeys.b}
        previousHotkey={hotkeys.left}
        nextHotkey={hotkeys.right}
        onClick={() =>
          isEgg ? onShowEgg() : setActiveModal(Modals.backgrounds)
        }
        onPrevious={() => (isEgg ? onShowEgg() : onBrowse(-1))}
        onNext={() => (isEgg ? onShowEgg() : onBrowse(1))}
      />
      {canTurnOff && (
        <MenuItem
          icon={EyeSlashIcon}
          onClick={() =>
            void setBackgroundSettings(
              { themes: enabled.filter((id) => id !== theme) },
              `${themeName} off`,
            )
          }
        >
          Turn off {themeName}
        </MenuItem>
      )}

      <MenuSeparator />
      <MenuGroup label="Look & feel">
        <MenuToggle
          label="Theme"
          value={appearance.theme}
          options={THEME_OPTIONS}
          onValueChange={(theme) =>
            void updateSettings(
              { ...settings, appearance: { ...appearance, theme } },
              `Theme: ${THEME_OPTIONS.find(({ value }) => value === theme)?.label}`,
            )
          }
        />
        <MenuSwatches
          label="Accent colour"
          value={appearance.accent}
          swatches={SWATCHES}
          onValueChange={(accent) =>
            void updateSettings(
              { ...settings, appearance: { ...appearance, accent } },
              `Accent colour: ${SWATCHES.find(({ value }) => value === accent)?.label}`,
            )
          }
        />
        <MenuItem
          icon={PaletteIcon}
          hotkey={hotkeys.l}
          onClick={() => openSettingsSection("appearance")}
        >
          Customise look &amp; feel
        </MenuItem>
      </MenuGroup>

      <MenuSeparator />
      <MenuGroup label="Show on homescreen" isCollapsible isCollapsedByDefault>
        {PARTS.map(({ key, label }) => (
          <MenuCheckbox
            key={key}
            checked={homescreen[key]}
            onCheckedChange={(checked) =>
              void updateSettings(
                { ...settings, homescreen: { ...homescreen, [key]: checked } },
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
        onClick={() => void setSidebarOpen(!settings.sidebar.isOpen)}
      >
        {settings.sidebar.isOpen ? "Close sidebar" : "Open sidebar"}
      </MenuItem>
    </>
  );

  return (
    // Fills the homescreen next to the sidebar, as the photo does.
    <ContextMenu {...props} className="flex flex-1" menu={menu}>
      {children}
    </ContextMenu>
  );
};

export default PhotoContextMenu;
