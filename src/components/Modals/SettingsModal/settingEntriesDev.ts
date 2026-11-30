import {
  ArchiveIcon,
  BellRingingIcon,
  BroomIcon,
  CheckCircleIcon,
  ClockCounterClockwiseIcon,
  EggIcon,
  LightbulbIcon,
  SparkleIcon,
  TrophyIcon,
} from "@phosphor-icons/react";

import { SettingEntry } from "./settingsTypes";

/** Tools for developing UpTab. Only in dev builds: production builds drop them. */
export const devEntries: SettingEntry[] =
  import.meta.env.VITE_IS_DEV === "true"
    ? [
        {
          kind: "custom",
          id: "dev.updateNotification",
          section: "dev",
          group: "Notifications",
          content: "dev",
          title: "Show the update notification",
          description: "As if UpTab was just updated.",
          keywords: ["update", "notification", "what's new", "debug", "dev"],
          icon: BellRingingIcon,
        },
        {
          kind: "custom",
          id: "dev.showTip",
          section: "dev",
          group: "Tips",
          content: "devTips",
          title: "Show a tip",
          description:
            "The next one in turn, on its own, whatever the odds. Show tips has to be on.",
          keywords: ["tips", "notification", "debug", "dev"],
          icon: LightbulbIcon,
        },
        {
          kind: "custom",
          id: "dev.completeTip",
          section: "dev",
          group: "Tips",
          content: "devTips",
          title: "Complete the tip showing",
          description: "As if you'd done it: plays the celebration.",
          keywords: ["tips", "celebration", "confetti", "debug", "dev"],
          icon: CheckCircleIcon,
        },
        {
          kind: "custom",
          id: "dev.tipProgress",
          section: "dev",
          group: "Tips",
          content: "devTips",
          title: "Tip progress",
          description:
            "Every tip done, or none: for the overview under Tips & tricks.",
          keywords: ["tips", "unlock", "lock", "completed", "debug", "dev"],
          icon: TrophyIcon,
        },
        {
          kind: "custom",
          id: "dev.tipsShown",
          section: "dev",
          group: "Tips",
          content: "devTips",
          title: "Tips shown",
          description:
            "Which tips have had a turn, which decides the next one. Done tips stay done.",
          keywords: ["tips", "viewed", "seen", "history", "debug", "dev"],
          icon: ClockCounterClockwiseIcon,
        },
        {
          kind: "custom",
          id: "dev.staleCatalogue",
          section: "dev",
          group: "Photos",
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
          group: "Photos",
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
          id: "dev.eggs",
          section: "dev",
          group: "Easter eggs",
          content: "devEggs",
          title: "Play an easter egg",
          description: "Shows an egg now, whatever the date or the odds.",
          keywords: ["easter egg", "sinterklaas", "christmas", "debug", "dev"],
          icon: EggIcon,
        },
        {
          kind: "custom",
          id: "dev.clearCaches",
          section: "dev",
          group: "Storage",
          content: "dev",
          title: "Clear caches",
          description:
            "Saved weather and calendar, the catalogue copy, favicons and the photo pick. Then reloads.",
          keywords: ["cache", "reset", "reload", "debug", "dev"],
          icon: BroomIcon,
        },
      ]
    : [];
