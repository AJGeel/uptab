import { BackgroundImage, Catalogue, CatalogueTheme } from "./types";

const SUPPORTED_VERSION = 1;

type Unknown = Record<string, unknown>;

const isObject = (value: unknown): value is Unknown =>
  typeof value === "object" && value !== null;

const isString = (value: unknown): value is string => typeof value === "string";

/** A colour as "#rrggbb", the only form the photo accent takes. */
export const isHex = (value: unknown): value is string =>
  isString(value) && /^#[0-9a-f]{6}$/i.test(value);

type Rendition = { width: number; url: string };

const isRendition = (value: unknown): value is Rendition =>
  isObject(value) && typeof value.width === "number" && isString(value.url);

const parseTheme = (raw: unknown): CatalogueTheme | undefined =>
  isObject(raw) && isString(raw.id) && isString(raw.name)
    ? {
        id: raw.id,
        name: raw.name,
        blurb: isString(raw.blurb) ? raw.blurb : undefined,
        coverImageIds: Array.isArray(raw.coverImageIds)
          ? raw.coverImageIds.filter(isString)
          : [],
      }
    : undefined;

const parseImage = (raw: unknown): BackgroundImage | undefined => {
  if (!isObject(raw) || !isString(raw.id) || !isString(raw.theme)) {
    return;
  }

  const sources = (Array.isArray(raw.sources) ? raw.sources : [])
    .filter(isRendition)
    .map(({ width, url }) => ({ width, url }))
    .sort((a, b) => a.width - b.width);

  if (sources.length === 0) {
    return;
  }

  return {
    id: raw.id,
    theme: raw.theme,
    author: isString(raw.author) ? raw.author : null,
    link: isString(raw.link) ? raw.link : null,
    color: isString(raw.color) ? raw.color : "#000000",
    // Older catalogues have no tone: their photos were all treated as light.
    tone: raw.tone === "dark" ? "dark" : "light",
    // Null for a monochrome photo, and in catalogues from before accents.
    accent: isHex(raw.accent) ? raw.accent : null,
    sources,
    thumbnail: isRendition(raw.thumbnail)
      ? { width: raw.thumbnail.width, url: raw.thumbnail.url }
      : null,
  };
};

/**
 * Reads a catalogue leniently: unknown fields are ignored and broken images
 * are skipped. Returns undefined for an unsupported version, which is a
 * breaking change UpTab can't read.
 */
export const parseCatalogue = (raw: unknown): Catalogue | undefined => {
  if (!isObject(raw) || raw.version !== SUPPORTED_VERSION) {
    return;
  }

  const themes = (Array.isArray(raw.themes) ? raw.themes : [])
    .map(parseTheme)
    .filter((theme) => theme !== undefined);

  const themeIds = new Set(themes.map((theme) => theme.id));

  const images = (Array.isArray(raw.images) ? raw.images : [])
    .map(parseImage)
    .filter(
      (image): image is BackgroundImage =>
        image !== undefined && themeIds.has(image.theme),
    );

  return { themes, images };
};
