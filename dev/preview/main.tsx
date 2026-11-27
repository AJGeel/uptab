/*
 * The real new tab, as a web page, to judge how a photo works with the text
 * on it. Run it with `bun preview`. uptab-website's adminland frames it once
 * and sends each photo as a message, `{ type: "uptab-preview", src, tone }`,
 * so cycling through photos never reloads the app. Opened on its own, it
 * takes `?src=<photo url>&tone=<light|dark>`.
 *
 * It fakes what the extension gets from outside (the catalogue, the weather,
 * the place) and seeds storage, so the real code runs end to end.
 * TODO: revisit this approach if the stub drifts from the extension, or if
 * running a second dev server next to the website gets in the way. The
 * alternatives were importing the widgets into the website, or a mock.
 */
import { QueryClient } from "@tanstack/react-query";
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createRoot } from "react-dom/client";
import { storage } from "webextension-polyfill";

import { geocode, LOCATION, TODAY, weather } from "../screenshots/fixtures";

type Photo = { src: string; tone: "light" | "dark" };

const THEME = "preview";

const readPhoto = (src: string | null, tone: string | null): Photo => ({
  src: src ?? "",
  tone: tone === "dark" ? "dark" : "light",
});

const params = new URLSearchParams(location.search);

/** A photo is a new image each time, so the extension treats it as a new pick. */
let count = 0;
let photo: Photo;
let imageId = "";

const catalogue = () => ({
  version: 1,
  generatedAt: new Date().toISOString(),
  themes: [{ id: THEME, name: "Preview" }],
  images: [
    {
      id: imageId,
      theme: THEME,
      author: null,
      link: null,
      color: "#808080",
      tone: photo.tone,
      sources: [{ width: 1920, url: photo.src }],
    },
  ],
});

const fakes: [RegExp, () => unknown][] = [
  [/\/backgrounds\/v1\/catalogue\.json/, catalogue],
  [/api\.open-meteo\.com/, weather],
  [/nominatim\.openstreetmap\.org/, geocode],
];
const realFetch = window.fetch.bind(window);

window.fetch = (input, init) => {
  const url = input instanceof Request ? input.url : String(input);
  const fake = fakes.find(([pattern]) => pattern.test(url));

  return fake
    ? Promise.resolve(Response.json(fake[1]()))
    : realFetch(input, init);
};

const queryClient = new QueryClient();

const show = async (next: Photo) => {
  photo = next;
  imageId = `preview-photo-${count++}`;

  await storage.local.set({ backgroundCatalogue: catalogue() });
  await storage.sync.set({ dailyBackground: { date: TODAY, imageId } });
  // Everything reads from storage again, as a new tab would.
  await queryClient.invalidateQueries();
};

const isPhotoMessage = (data: unknown): data is Photo & { type: string } =>
  typeof data === "object" &&
  data !== null &&
  (data as { type?: unknown }).type === "uptab-preview";

let isMounted = false;
let resolveFirst: (photo: Photo) => void = () => {};
const first = new Promise<Photo>((resolve) => {
  resolveFirst = resolve;
});

window.addEventListener("message", ({ data }) => {
  if (!isPhotoMessage(data)) {
    return;
  }

  const next = readPhoto(data.src, data.tone);

  if (isMounted) {
    void show(next);
  } else {
    resolveFirst(next);
  }
});

if (params.has("src")) {
  resolveFirst(readPhoto(params.get("src"), params.get("tone")));
} else {
  // Tells the page that frames this one that it can send a photo, until one comes: that page may still be loading.
  const ping = () =>
    window.parent.postMessage({ type: "uptab-preview-ready" }, "*");
  const timer = setInterval(ping, 300);

  ping();
  void first.then(() => clearInterval(timer));
}

photo = await first;
imageId = `preview-photo-${count++}`;

await storage.sync.set({
  backgroundSettings: { themes: [THEME] },
  dailyBackground: { date: TODAY, imageId },
});
await storage.local.set({
  backgroundCatalogue: catalogue(),
  // No notices over the photo, and a place, so the weather shows.
  errorReportsNudgedAt: Date.now(),
  feedbackAskedAt: Date.now(),
  settings: {
    // An easter egg would replace the photo being judged.
    appearance: { disableFun: true },
    calendar: { showConnectPrompt: false },
    location: {
      active: "preview",
      saved: [{ id: "preview", label: "Amsterdam", ...LOCATION }],
    },
  },
});

const { default: Homescreen } =
  await import("@/src/components/Homescreen/Homescreen");
const { persistOptions } = await import("@/src/services/persistQueries");

await import("@/assets/styles/tailwind.css");
await import("@/pages/newtab/index.css");

isMounted = true;
createRoot(document.querySelector("#__root")!).render(
  <PersistQueryClientProvider
    client={queryClient}
    persistOptions={persistOptions}
  >
    <Homescreen />
  </PersistQueryClientProvider>,
);
