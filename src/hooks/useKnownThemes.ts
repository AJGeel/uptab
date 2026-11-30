import { useEffect, useEffectEvent } from "react";

import {
  getAvailableThemes,
  getNewThemes,
} from "@/src/services/backgrounds/pickDailyImage";

import { useBackgroundCatalogue } from "./queries/useBackgroundCatalogue";
import { useSettings } from "./useSettings";

/**
 * Records the themes there are the first time this runs (a new install, or the
 * update that added it), so the user keeps everything they have now. Themes
 * the catalogue adds after that are marked new.
 */
export const useRecordKnownThemes = () => {
  const { data: settings, setBackgroundSettings } = useSettings();
  // Not the user's own photos: those can load before the catalogue does.
  const { remoteCatalogue } = useBackgroundCatalogue();
  const available = remoteCatalogue ? getAvailableThemes(remoteCatalogue) : [];
  // Offline on the first run there's nothing to record yet: it waits for a catalogue.
  const needsRecording =
    settings?.backgrounds.knownThemes.length === 0 && available.length > 0;

  const record = useEffectEvent(
    () => void setBackgroundSettings({ knownThemes: available }),
  );

  useEffect(() => {
    if (needsRecording) {
      record();
    }
  }, [needsRecording]);
};

/** Themes added since the user last opened the picker: on, and marked new. */
export const useNewThemes = () => {
  const { data: settings } = useSettings();
  const { catalogue } = useBackgroundCatalogue();

  return catalogue && settings
    ? getNewThemes(catalogue, settings.backgrounds.knownThemes)
    : [];
};
