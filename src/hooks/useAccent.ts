import { useEffect } from "react";

import {
  applyAccent,
  recallPhotoColour,
  rememberPhotoColour,
} from "@/src/services/settings/accents";

import { useSettings } from "./useSettings";

/**
 * Puts the chosen accent colour on the page, and keeps it there as it, the
 * photo or the theme changes. `photo` is the page's photo: its colour is
 * undefined until the photo is picked, and the last photo's stays until then.
 * Without a photo, as in the popup, the photo accent is Blue. A temporary
 * photo's colour, as an easter egg's, isn't kept for the next page.
 */
export const useAccent = (photo?: {
  colour: string | null | undefined;
  isTemporary?: boolean;
}) => {
  const accent = useSettings().data?.appearance.accent;
  const hasPhoto = photo !== undefined;
  const colour = photo?.colour;
  const isTemporary = photo?.isTemporary ?? false;

  useEffect(() => {
    if (!accent) {
      return;
    }

    if (hasPhoto && colour !== undefined && !isTemporary) {
      rememberPhotoColour(colour);
    }

    const apply = () =>
      applyAccent(
        accent,
        !hasPhoto ? null : colour === undefined ? recallPhotoColour() : colour,
      );

    apply();

    if (accent !== "photo") {
      return;
    }

    // The photo's colours are made for one theme: the system's can flip too.
    const observer = new MutationObserver(apply);

    observer.observe(document.documentElement, {
      attributeFilter: ["data-theme"],
    });

    return () => observer.disconnect();
  }, [accent, hasPhoto, colour, isTemporary]);
};
