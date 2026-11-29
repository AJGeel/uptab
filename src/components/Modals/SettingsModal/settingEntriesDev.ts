import {
  ArchiveIcon,
  BellRingingIcon,
  BroomIcon,
  EggIcon,
  SparkleIcon,
} from "@phosphor-icons/react";

import { SettingEntry } from "./settingsTypes";

/** Tools for developing UpTab. Only in dev builds: production builds drop them. */
export const devEntries: SettingEntry[] =
  import.meta.env.VITE_IS_DEV === "true"
    ? [
        {
          kind: "custom",
          id: "dev.eggs",
          section: "dev",
          content: "devEggs",
          title: "Play an easter egg",
          description: "Shows an egg now, whatever the date or the odds.",
          keywords: ["easter egg", "sinterklaas", "christmas", "debug", "dev"],
          icon: EggIcon,
        },
        {
          kind: "custom",
          id: "dev.staleCatalogue",
          section: "dev",
          content: "dev",
          title: "Stale catalogue",
          description:
            "Only Holland, as an old copy would have it. The next tab fetches the live one again.",
          keywords: ["backgrounds", "catalogue", "themes", "debug", "dev"],
          icon: ArchiveIcon,
        },
        {
          kind: "custom",
          id: "dev.newThemes",
          section: "dev",
          content: "dev",
          title: "Make themes new",
          description:
            "Forgets every theme but Holland, so the rest show as new, with confetti.",
          keywords: [
            "backgrounds",
            "themes",
            "new",
            "confetti",
            "debug",
            "dev",
          ],
          icon: SparkleIcon,
        },
        {
          kind: "custom",
          id: "dev.updateNotification",
          section: "dev",
          content: "dev",
          title: "Show the update notification",
          description: "As if UpTab was just updated.",
          keywords: ["update", "notification", "what's new", "debug", "dev"],
          icon: BellRingingIcon,
        },
        {
          kind: "custom",
          id: "dev.clearCaches",
          section: "dev",
          content: "dev",
          title: "Clear caches",
          description:
            "Saved weather and calendar, the catalogue copy, favicons and the photo pick. Then reloads.",
          keywords: ["cache", "reset", "reload", "debug", "dev"],
          icon: BroomIcon,
        },
      ]
    : [];
