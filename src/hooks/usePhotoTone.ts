import { useEffect, useState } from "react";

import { BackgroundImage } from "../services/backgrounds/types";

type Tone = BackgroundImage["tone"];

/** About half of the photo's fade, which is when the text changes. */
const SWITCH_DELAY = 350;

type PhotoTone = {
  tone?: Tone;
  /** The opposite of the tone: light text on a dark photo. */
  textColor?: Tone;
};

/**
 * The photo's tone, and the colour of the text on it. The first one applies
 * straight away, as there's no photo to fade from. A later one waits until the
 * new photo is about half faded in, and changes in one step: fading would pass
 * through a blue-grey, as the dark text is a navy. Both undefined until a
 * photo is picked.
 */
export const usePhotoTone = (tone: Tone | undefined): PhotoTone => {
  const [shown, setShown] = useState(tone);

  if (shown === undefined && tone !== undefined) {
    setShown(tone);
  }

  useEffect(() => {
    if (tone === undefined || tone === shown) {
      return;
    }

    const timeout = setTimeout(() => setShown(tone), SWITCH_DELAY);

    return () => clearTimeout(timeout);
  }, [tone, shown]);

  if (!shown) {
    return {};
  }

  return { tone: shown, textColor: shown === "dark" ? "light" : "dark" };
};
