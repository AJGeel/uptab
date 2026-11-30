import {
  CalendarDotsIcon,
  CalendarPlusIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";

import { field, SettingEntry } from "./settingsTypes";

export const calendarEntries: SettingEntry[] = [
  {
    kind: "custom",
    id: "calendar.connection",
    section: "calendar",
    content: "calendarConnection",
    title: "Your events",
    description: "See what's next from Google Calendar or Outlook. Read-only.",
    keywords: [
      "google",
      "outlook",
      "microsoft",
      "agenda",
      "events",
      "connect",
      "disconnect",
      "secret address",
      "meeting",
      "schedule",
    ],
    icon: CalendarDotsIcon,
  },
  {
    kind: "switch",
    id: "calendar.showConnectPrompt",
    section: "calendar",
    ...field("calendar", "showConnectPrompt"),
    visibleWhen: "disconnected",
    title: "Calendar prompt",
    description: "Offer to connect your calendar, under the date.",
    keywords: ["hide", "opt out", "connect", "nag", "dismiss", "remove"],
    icon: CalendarPlusIcon,
  },
  {
    kind: "switch",
    id: "calendar.showJoinButton",
    section: "calendar",
    ...field("calendar", "showJoinButton"),
    visibleWhen: "connected",
    title: "Join button",
    description: "Show Join for Meet, Zoom and Teams links.",
    keywords: ["meeting", "video", "call", "meet", "zoom", "teams", "link"],
    icon: VideoCameraIcon,
  },
];
