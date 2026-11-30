import {
  BugIcon,
  CalendarDotsIcon,
  CloudSunIcon,
  HouseIcon,
  ImagesIcon,
  MapPinIcon,
  PaletteIcon,
  SidebarSimpleIcon,
  TrophyIcon,
} from "@phosphor-icons/react";

import UpTabIcon from "@/src/components/ui/UpTabIcon";
import { defaultSettings } from "@/src/services/settings/defaultSettings";

import { Section } from "./settingsTypes";

export { settingEntries } from "./settingEntries";
export type {
  CustomEntry,
  Section,
  SegmentedEntry,
  SwatchesEntry,
  SettingEntry,
  SwitchEntry,
} from "./settingsTypes";

const allSections: Section[] = [
  {
    id: "general",
    label: "About UpTab",
    icon: UpTabIcon,
    // Updates & tips. Not error reports: turning those back on asks the browser first.
    reset: (settings) => ({
      ...settings,
      sidebar: {
        ...settings.sidebar,
        showUpdates: defaultSettings.sidebar.showUpdates,
        showTips: defaultSettings.sidebar.showTips,
        feedbackFrequency: defaultSettings.sidebar.feedbackFrequency,
      },
    }),
  },
  {
    id: "sidebar",
    label: "Sidebar",
    icon: SidebarSimpleIcon,
    // Only what's on this page: the rest of the sidebar group is under About UpTab.
    reset: (settings) => {
      const { sidebar, calendar, search } = defaultSettings;

      return {
        ...settings,
        sidebar: {
          ...settings.sidebar,
          isOpen: sidebar.isOpen,
          showFeedbackPrompt: sidebar.showFeedbackPrompt,
          showInfoWidget: sidebar.showInfoWidget,
          showShortlinks: sidebar.showShortlinks,
          shortlinkColumns: sidebar.shortlinkColumns,
          showBookmarks: sidebar.showBookmarks,
        },
        calendar: {
          ...settings.calendar,
          showInSidebar: calendar.showInSidebar,
        },
        search,
      };
    },
  },
  {
    id: "homescreen",
    label: "Homescreen",
    icon: HouseIcon,
    reset: (settings) => ({
      ...settings,
      homescreen: defaultSettings.homescreen,
      calendar: {
        ...settings.calendar,
        showOnHomescreen: defaultSettings.calendar.showOnHomescreen,
      },
    }),
  },
  {
    id: "photos",
    label: "Photos",
    icon: ImagesIcon,
    reset: (settings) => ({
      ...settings,
      backgrounds: defaultSettings.backgrounds,
    }),
  },
  { id: "location", label: "Location", icon: MapPinIcon },
  {
    id: "weather",
    label: "Weather & date",
    icon: CloudSunIcon,
    reset: (settings) => ({
      ...settings,
      units: defaultSettings.units,
      forecast: defaultSettings.forecast,
      dateTime: {
        ...settings.dateTime,
        timeFormat: defaultSettings.dateTime.timeFormat,
        forecastDays: defaultSettings.dateTime.forecastDays,
      },
    }),
  },
  { id: "calendar", label: "Calendar", icon: CalendarDotsIcon },
  {
    id: "appearance",
    label: "Look & feel",
    icon: PaletteIcon,
    reset: (settings) => ({
      ...settings,
      appearance: defaultSettings.appearance,
    }),
  },
  { id: "tips", label: "Tips & tricks", icon: TrophyIcon },
  // Only while developing: production builds drop it.
  ...(import.meta.env.VITE_IS_DEV === "true"
    ? [{ id: "dev", label: "Dev Tools", icon: BugIcon } satisfies Section]
    : []),
];

/** A to Z, as the menu lists them. */
export const sections = [...allSections].sort((a, b) =>
  a.label.localeCompare(b.label),
);
