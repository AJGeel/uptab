import { measureTone, widgetRegion } from "./measureTone";
import { BackgroundImage } from "./types";
import { pickAccent } from "../photoAccent/accent";
import { oklchToHex } from "../photoAccent/oklch";

/** The theme ID that local photos use, next to the catalogue's themes. */
export const LOCAL_THEME = "local";

/** Longest side of the stored photo; larger files are scaled down. */
const MAX_SIZE = 3840;
const THUMBNAIL_SIZE = 240;

type LocalPhoto = {
  id: string;
  /** Name, size and date of the original file, to skip it when added again. */
  fileKey: string;
  addedAt: number;
  width: number;
  color: string;
  /** Detected when the photo is added. Missing on photos added before tones existed. */
  tone?: BackgroundImage["tone"];
  /** Picked when the photo is added. Missing on photos added before accents existed. */
  accent?: string | null;
  image: Blob;
  thumbnail: Blob;
};

const DB_NAME = "localPhotos";
const STORE = "photos";

const openDb = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () =>
      request.result.createObjectStore(STORE, { keyPath: "id" });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const run = async <T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T> | void,
) => {
  const db = await openDb();

  return new Promise<T>((resolve, reject) => {
    const transaction = db.transaction(STORE, mode);
    const request = action(transaction.objectStore(STORE));

    transaction.oncomplete = () => resolve(request?.result as T);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  }).finally(() => db.close());
};

const getFileKey = (file: File) =>
  `${file.name}:${file.size}:${file.lastModified}`;

const resize = async (bitmap: ImageBitmap, maxSize: number) => {
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
  const canvas = new OffscreenCanvas(
    Math.round(bitmap.width * scale),
    Math.round(bitmap.height * scale),
  );

  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  return {
    width: canvas.width,
    blob: await canvas.convertToBlob({ type: "image/webp", quality: 0.85 }),
  };
};

/** Small enough to be quick, big enough to tell a busy corner from a calm one. */
const TONE_SAMPLE_WIDTH = 240;

/** The photo's average colour, shown while it loads. */
const getColor = (bitmap: ImageBitmap) => {
  const canvas = new OffscreenCanvas(1, 1);
  const context = canvas.getContext("2d");

  context?.drawImage(bitmap, 0, 0, 1, 1);
  const [r, g, b] = context?.getImageData(0, 0, 1, 1).data ?? [0, 0, 0];

  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
};

/** The text tone for the part of the photo behind the clock and weather. */
const getTone = (bitmap: ImageBitmap) => {
  const scale = TONE_SAMPLE_WIDTH / bitmap.width;
  const canvas = new OffscreenCanvas(
    TONE_SAMPLE_WIDTH,
    Math.max(1, Math.round(bitmap.height * scale)),
  );
  const context = canvas.getContext("2d");

  context?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const { left, top, width, height } = widgetRegion(
    canvas.width,
    canvas.height,
  );
  const pixels = context?.getImageData(left, top, width, height).data;

  return pixels ? measureTone(pixels) : "light";
};

/** Small enough to be quick, big enough to tell what colours a photo has. As the catalogue build. */
const ACCENT_SAMPLE_WIDTH = 64;

/** The photo's most striking colour, for the photo accent, or null for a monochrome one. */
const getAccent = (bitmap: ImageBitmap) => {
  const scale = ACCENT_SAMPLE_WIDTH / bitmap.width;
  const canvas = new OffscreenCanvas(
    ACCENT_SAMPLE_WIDTH,
    Math.max(1, Math.round(bitmap.height * scale)),
  );
  const context = canvas.getContext("2d");

  context?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const rgba = context?.getImageData(0, 0, canvas.width, canvas.height).data;

  if (!rgba) {
    return null;
  }

  // pickAccent takes RGB, without the alpha.
  const rgb = new Uint8Array((rgba.length / 4) * 3);

  for (let i = 0; i < rgba.length / 4; i++) {
    rgb[i * 3] = rgba[i * 4];
    rgb[i * 3 + 1] = rgba[i * 4 + 1];
    rgb[i * 3 + 2] = rgba[i * 4 + 2];
  }

  const accent = pickAccent(rgb);

  return accent ? oklchToHex(accent) : null;
};

const toLocalPhoto = async (file: File): Promise<LocalPhoto> => {
  const bitmap = await createImageBitmap(file);

  try {
    const [image, thumbnail] = await Promise.all([
      resize(bitmap, MAX_SIZE),
      resize(bitmap, THUMBNAIL_SIZE),
    ]);

    return {
      id: crypto.randomUUID(),
      fileKey: getFileKey(file),
      addedAt: Date.now(),
      width: image.width,
      color: getColor(bitmap),
      tone: getTone(bitmap),
      accent: getAccent(bitmap),
      image: image.blob,
      thumbnail: thumbnail.blob,
    };
  } finally {
    bitmap.close();
  }
};

// Object URLs live as long as the tab, so each photo gets one once.
const urls = new Map<string, { image: string; thumbnail: string }>();

const toBackgroundImage = (photo: LocalPhoto): BackgroundImage => {
  if (!urls.has(photo.id)) {
    urls.set(photo.id, {
      image: URL.createObjectURL(photo.image),
      thumbnail: URL.createObjectURL(photo.thumbnail),
    });
  }

  const url = urls.get(photo.id)!;

  return {
    id: photo.id,
    theme: LOCAL_THEME,
    author: null,
    link: null,
    color: photo.color,
    // Photos from before tone detection get dark text, as they always did.
    tone: photo.tone ?? "light",
    accent: photo.accent ?? null,
    sources: [{ width: photo.width, url: url.image }],
    thumbnail: { width: THUMBNAIL_SIZE, url: url.thumbnail },
  };
};

const revoke = (ids: string[]) =>
  ids.forEach((id) => {
    const url = urls.get(id);

    if (url) {
      URL.revokeObjectURL(url.image);
      URL.revokeObjectURL(url.thumbnail);
      urls.delete(id);
    }
  });

/** Local photos, oldest first. */
export const getLocalPhotos = async () => {
  const photos = await run<LocalPhoto[]>("readonly", (store) => store.getAll());

  return photos.sort((a, b) => a.addedAt - b.addedAt).map(toBackgroundImage);
};

export type AddResult = { added: number; duplicates: number; failed: number };

/** Adds the image files, skipping ones that were added before. */
export const addLocalPhotos = async (
  files: File[],
  onProgress?: (done: number) => void,
): Promise<AddResult> => {
  const photos = await run<LocalPhoto[]>("readonly", (store) => store.getAll());
  const known = new Set(photos.map((photo) => photo.fileKey));
  const result: AddResult = { added: 0, duplicates: 0, failed: 0 };

  for (const [i, file] of files.entries()) {
    if (known.has(getFileKey(file))) {
      result.duplicates++;
    } else {
      try {
        const photo = await toLocalPhoto(file);

        await run("readwrite", (store) => store.add(photo));
        known.add(photo.fileKey);
        result.added++;
      } catch (error) {
        // Out of space: the remaining files won't fit either.
        if (
          error instanceof DOMException &&
          error.name === "QuotaExceededError"
        ) {
          throw error;
        }

        result.failed++;
      }
    }

    onProgress?.(i + 1);
  }

  return result;
};

export const deleteLocalPhotos = async (ids: string[]) => {
  await run("readwrite", (store) => ids.forEach((id) => store.delete(id)));
  revoke(ids);
};

export const clearLocalPhotos = async () => {
  await run("readwrite", (store) => store.clear());
  revoke([...urls.keys()]);
};
