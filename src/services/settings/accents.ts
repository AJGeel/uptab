import { Icon, ImageIcon } from "@phosphor-icons/react";

import { AccentId } from "./types";
import { isHex } from "../backgrounds/parseCatalogue";
import {
  PHOTO_ACCENT_VARS,
  photoAccentVars,
} from "../photoAccent/photoAccentVars";

/**
 * The colours to choose from, in rainbow order, then the photo's own. Their
 * ramps are in tailwind.css, under `data-accent`. Blue is the page's own, so
 * it needs none. The photo's is only known on the page: see `applyAccent`.
 */
export const ACCENTS: {
  id: AccentId;
  label: string;
  swatch: string;
  /** For the check mark on the swatch, when white wouldn't show. */
  checkColor?: string;
  /** Shown on the swatch while it isn't chosen. */
  icon?: Icon;
}[] = [
  { id: "rose", label: "Red", swatch: "oklch(58.6% 0.253 17.585)" },
  { id: "orange", label: "Orange", swatch: "oklch(64.6% 0.222 41.116)" },
  {
    id: "yellow",
    label: "Yellow",
    swatch: "oklch(83% 0.175 90)",
    checkColor: "oklch(24% 0.05 70)",
  },
  { id: "emerald", label: "Green", swatch: "oklch(59.6% 0.145 163.225)" },
  { id: "sky", label: "Blue", swatch: "#138cd0" },
  { id: "indigo", label: "Indigo", swatch: "oklch(51.1% 0.262 276.966)" },
  { id: "violet", label: "Violet", swatch: "oklch(54.1% 0.281 293.009)" },
  { id: "pink", label: "Pink", swatch: "oklch(59.2% 0.249 0.584)" },
  {
    id: "photo",
    label: "Match photo",
    // The photo's colour, set by `applyAccent`. Blue until there is one.
    swatch: "var(--photo-swatch, #138cd0)",
    checkColor: "var(--photo-swatch-check, #fff)",
    icon: ImageIcon,
  },
];

const STORAGE_KEY = "uptab.accent";

const isAccent = (value: string | null): value is AccentId =>
  ACCENTS.some(({ id }) => id === value);

const PHOTO_STORAGE_KEY = "uptab.photoAccent";

const currentTheme = () =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light";

/**
 * Writes the photo's colours on the page, for the current theme, or clears
 * them for the page's own (Blue's) colours.
 */
const setPhotoColours = (hex: string | null) => {
  const { style } = document.documentElement;

  PHOTO_ACCENT_VARS.forEach((name) => style.removeProperty(name));

  if (hex) {
    Object.entries(photoAccentVars(hex, currentTheme())).forEach(
      ([name, value]) => style.setProperty(name, value),
    );
  }
};

/** The photo's swatch, in the photo's colour whatever the accent. */
const setPhotoSwatch = (hex: string | null) => {
  const { style } = document.documentElement;

  if (hex) {
    const vars = photoAccentVars(hex, "light");

    style.setProperty("--photo-swatch", vars["--color-sky-500"]);
    style.setProperty("--photo-swatch-check", vars["--color-on-accent"]);
  } else {
    style.removeProperty("--photo-swatch");
    style.removeProperty("--photo-swatch-check");
  }
};

/**
 * Sets the accent on the page. The default one is the page's own colours.
 * `photoColour` is the current photo's, as "#rrggbb": null when it has none,
 * or on a page without a photo, where the photo accent is Blue. Its colours
 * hold for the current theme only, so apply it again when that changes.
 */
export const applyAccent = (accent: AccentId, photoColour: string | null) => {
  if (accent === "sky") {
    delete document.documentElement.dataset.accent;
  } else {
    document.documentElement.dataset.accent = accent;
  }

  setPhotoColours(accent === "photo" ? photoColour : null);
  setPhotoSwatch(photoColour);

  try {
    localStorage.setItem(STORAGE_KEY, accent);
  } catch {
    // Without it, the next page starts in the default colour for a moment.
  }
};

/** Keeps the current photo's colour, for the next page to start in. */
export const rememberPhotoColour = (hex: string | null) => {
  try {
    if (hex) {
      localStorage.setItem(PHOTO_STORAGE_KEY, hex);
    } else {
      localStorage.removeItem(PHOTO_STORAGE_KEY);
    }
  } catch {
    // The next page starts in Blue until its photo is picked.
  }
};

/**
 * The last photo's colour, until this page's photo is picked. Anything else
 * there, as from a corrupted profile, would make every colour invalid: Blue.
 */
export const recallPhotoColour = () => {
  try {
    const hex = localStorage.getItem(PHOTO_STORAGE_KEY);

    return isHex(hex) ? hex : null;
  } catch {
    return null;
  }
};

/**
 * Applies the last accent before the first paint: the settings load a moment
 * later, and the page would flash the default colour until they do. With
 * `withPhoto`, the photo accent takes the last photo's colour, for the
 * current theme: restore that first.
 */
export const restoreAccent = ({ withPhoto }: { withPhoto: boolean }) => {
  try {
    const accent = localStorage.getItem(STORAGE_KEY);

    if (isAccent(accent) && accent !== "sky") {
      document.documentElement.dataset.accent = accent;
    }

    if (withPhoto) {
      setPhotoSwatch(recallPhotoColour());

      if (accent === "photo") {
        setPhotoColours(recallPhotoColour());
      }
    }
  } catch {
    // The settings apply it in a moment.
  }
};
