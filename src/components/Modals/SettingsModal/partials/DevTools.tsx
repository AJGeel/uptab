import { useQueryClient } from "@tanstack/react-query";
import { storage } from "webextension-polyfill";

import { SAVED_KEY, useCatalogue } from "@/src/hooks/queries/useCatalogue";
import { useNotificationStore } from "@/src/hooks/stores/useNotificationStore";
import { useNewThemes } from "@/src/hooks/useKnownThemes";
import { useSettings } from "@/src/hooks/useSettings";
import { CATALOGUE_STORAGE_KEY } from "@/src/services/backgrounds/getCatalogue";
import { parseCatalogue } from "@/src/services/backgrounds/parseCatalogue";
import { setUpdateNotification } from "@/src/services/updateNotification/setUpdateNotification";

import SettingRow from "./SettingRow";
import Button, { buttonVariants } from "../../../ui/Button";
import { SettingEntry } from "../settingsRegistry";

/** The theme a stale catalogue keeps: the oldest one. */
const STALE_THEME = "holland";

type RawCatalogue = {
  themes: { id: string }[];
  images: { theme: string }[];
};

const readRawCatalogue = async () =>
  ((await storage.local.get(CATALOGUE_STORAGE_KEY))[CATALOGUE_STORAGE_KEY] ??
    null) as RawCatalogue | null;

const SmallButton = (props: { label: string; onClick: () => void }) => (
  <Button
    {...props}
    variant={buttonVariants.secondary}
    className="px-3 py-1.5 text-sm whitespace-nowrap"
  />
);

/** Development only: one of the tools in the Developer section, by its id. */
const DevTools = ({ entry, query }: { entry: SettingEntry; query: string }) => {
  const queryClient = useQueryClient();
  const { data: settings, setBackgroundSettings } = useSettings();
  const { catalogue, refresh } = useCatalogue();
  const newThemes = useNewThemes();
  // Nothing but the stale theme left: there's a live catalogue to restore.
  const isStale =
    !!catalogue && catalogue.themes.every((theme) => theme.id === STALE_THEME);

  // Saved as received, like a real old copy, and shown in this tab straight away.
  const makeCatalogueStale = async () => {
    const raw = await readRawCatalogue();

    if (!raw) {
      return;
    }

    const stale = {
      ...raw,
      themes: raw.themes.filter((theme) => theme.id === STALE_THEME),
      images: raw.images.filter((image) => image.theme === STALE_THEME),
    };

    await storage.local.set({ [CATALOGUE_STORAGE_KEY]: stale });
    queryClient.setQueryData(SAVED_KEY, parseCatalogue(stale) ?? null);
  };

  // A tab picks its notifications when it opens: picked again once the flag is read.
  const showUpdate = async () => {
    await setUpdateNotification(true);
    await queryClient.invalidateQueries({ queryKey: ["notification"] });
    useNotificationStore.getState().pickAgain();
  };

  const clearCaches = async () => {
    await Promise.all([
      storage.local.remove(["queryCache", CATALOGUE_STORAGE_KEY]),
      storage.sync.remove("dailyBackground"),
    ]);
    localStorage.removeItem("faviconCache");
    location.reload();
  };

  const controls: Record<string, React.ReactNode> = {
    "dev.staleCatalogue": isStale ? (
      <SmallButton label="Restore" onClick={() => void refresh()} />
    ) : (
      <SmallButton label="Make stale" onClick={makeCatalogueStale} />
    ),
    "dev.newThemes":
      newThemes.length > 0 ? (
        <SmallButton
          label="Restore"
          onClick={() =>
            void setBackgroundSettings({
              knownThemes: [
                ...(settings?.backgrounds.knownThemes ?? []),
                ...newThemes,
              ],
            })
          }
        />
      ) : (
        <SmallButton
          label="Make new"
          onClick={() =>
            void setBackgroundSettings({
              themes: [],
              knownThemes: [STALE_THEME],
            })
          }
        />
      ),
    "dev.updateNotification": <SmallButton label="Show" onClick={showUpdate} />,
    "dev.clearCaches": (
      <SmallButton label="Clear and reload" onClick={clearCaches} />
    ),
  };

  return (
    <SettingRow
      settingId={entry.id}
      icon={entry.icon}
      title={entry.title}
      description={entry.description}
      query={query}
    >
      {controls[entry.id]}
    </SettingRow>
  );
};

export default DevTools;
