import { LOCAL_THEME } from "./localPhotos";
import { BackgroundImage, Catalogue } from "./types";

/** The photo shown for a stretch of time (`date`: see getPhotoPeriod), stored so arrow-key browsing sticks. */
export type DailyPick = { date: string; imageId: string };

/** The catalogue's themes that have photos, in catalogue order. */
export const getAvailableThemes = (catalogue: Catalogue) =>
  catalogue.themes
    .map((theme) => theme.id)
    .filter((id) => catalogue.images.some((image) => image.theme === id));

/**
 * Whether a theme was offered to the user already. Themes added to the
 * catalogue later are opt-in. With nothing recorded yet, every theme counts,
 * and the user's own photos always do.
 */
const isKnown = (id: string, knownThemes: string[]) =>
  knownThemes.length === 0 || id === LOCAL_THEME || knownThemes.includes(id);

/**
 * The themes in use: the enabled ones that are still in the catalogue and have
 * photos. With none enabled (the default): every known theme. With none of
 * them left: the known themes, or else every theme.
 */
export const getEnabledThemes = (
  catalogue: Catalogue,
  themes: string[],
  knownThemes: string[] = [],
) => {
  const available = getAvailableThemes(catalogue);
  const known = available.filter((id) => isKnown(id, knownThemes));
  const enabled =
    themes.length > 0 ? available.filter((id) => themes.includes(id)) : known;

  if (enabled.length > 0) {
    return enabled;
  }

  return known.length > 0 ? known : available;
};

/** Themes added since the user was last shown the list: off until turned on. */
export const getNewThemes = (catalogue: Catalogue, knownThemes: string[]) =>
  getAvailableThemes(catalogue).filter((id) => !isKnown(id, knownThemes));

/** Photos from the themes in use (see getEnabledThemes). */
export const getEnabledImages = (
  catalogue: Catalogue,
  themes: string[],
  knownThemes: string[] = [],
) => {
  const enabled = getEnabledThemes(catalogue, themes, knownThemes);

  return catalogue.images.filter((image) => enabled.includes(image.theme));
};

/** A well-mixed hash, so similar inputs give unrelated results. */
export const hash = (value: string) => {
  let result = [...value].reduce(
    (acc, char) => Math.imul(acc ^ char.charCodeAt(0), 0x01000193),
    0x811c9dc5,
  );

  result = Math.imul(result ^ (result >>> 16), 0x85ebca6b);
  result = Math.imul(result ^ (result >>> 13), 0xc2b2ae35);

  return (result ^ (result >>> 16)) >>> 0;
};

/**
 * Every photo in the order they're browsed for the date: a shuffle that's the
 * same each time, so going forward and back meets the same photos. Each photo
 * is scored on its own, so devices with slightly different photos (local ones,
 * an older catalogue) still agree on the shared ones.
 */
export const orderImages = (images: BackgroundImage[], date: string) =>
  images
    .map((image) => ({ image, score: hash(`${date}:${image.id}`) }))
    .sort((a, b) => b.score - a.score || (a.image.id < b.image.id ? -1 : 1))
    .map(({ image }) => image);

/**
 * Today's photo: the stored pick if it's from today and still available,
 * otherwise the first of the date's order (see orderImages).
 */
export const pickDailyImage = (
  images: BackgroundImage[],
  date: string,
  stored?: DailyPick | null,
): BackgroundImage | undefined =>
  (stored?.date === date
    ? images.find((image) => image.id === stored.imageId)
    : undefined) ?? orderImages(images, date)[0];
