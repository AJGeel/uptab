import { PlusIcon } from "@phosphor-icons/react";
import { useEffect, useEffectEvent, useState } from "react";

import { useBackgroundCatalogue } from "@/src/hooks/queries/useBackgroundCatalogue";
import { useEggStore } from "@/src/hooks/stores/useEggStore";
import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import useKeyPress from "@/src/hooks/useKeyPress";
import { useSettings } from "@/src/hooks/useSettings";
import { LOCAL_THEME } from "@/src/services/backgrounds/localPhotos";
import {
  getEnabledThemes,
  getNewThemes,
} from "@/src/services/backgrounds/pickDailyImage";
import { BackgroundImage } from "@/src/services/backgrounds/types";
import { hotkeys } from "@/src/services/hotkeys/hotkeys";
import { completeTip } from "@/src/services/tips/completeTip";

import BackgroundRow, { Cover } from "./partials/BackgroundRow";
import ThemeContextMenu from "./partials/ThemeContextMenu";
import Button, { buttonVariants } from "../../ui/Button";
import Modal from "../../ui/Modal";
import QuickSettings from "../SettingsModal/partials/QuickSettings";

const COVER_COUNT = 4;

/** The background's cover photos, topped up with its other photos if there are fewer. */
const getCovers = (
  coverImageIds: string[],
  images: BackgroundImage[],
): Cover[] => {
  const covers = coverImageIds
    .map((id) => images.find((image) => image.id === id))
    .filter((image) => image !== undefined);
  const others = images.filter((image) => !covers.includes(image));

  return [...covers, ...others].slice(0, COVER_COUNT).map((image) => ({
    id: image.id,
    color: image.color,
    thumbnailUrl: image.thumbnail?.url ?? null,
  }));
};

const BackgroundsModal = () => {
  const { data: settings, setBackgroundSettings } = useSettings();
  const { catalogue, remoteCatalogue, refresh, isRefreshing } =
    useBackgroundCatalogue();
  // What the last check found, shown briefly in place of the button label.
  const [refreshResult, setRefreshResult] = useState<string | null>(null);
  const activeModal = useModalStore((state) => state.activeModal);
  const setActiveModal = useModalStore((state) => state.setActiveModal);
  const openModal = useModalStore((state) => state.openModal);
  const closeModal = useModalStore((state) => state.closeModal);
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );

  const activeEgg = useEggStore((state) => state.activeEgg);

  const themes =
    catalogue?.themes
      .map((theme) => {
        const images = catalogue.images.filter(
          (image) => image.theme === theme.id,
        );

        return {
          ...theme,
          count: images.length,
          covers: getCovers(theme.coverImageIds, images),
        };
      })
      .filter((theme) => theme.count > 0)
      // A to Z, after the user's own photos.
      .sort((a, b) =>
        a.id === LOCAL_THEME
          ? -1
          : b.id === LOCAL_THEME
            ? 1
            : a.name.localeCompare(b.name),
      ) ?? [];

  const knownThemes = settings?.backgrounds.knownThemes ?? [];
  // What's actually shown, including the fallback when nothing valid is saved.
  const selected =
    catalogue && settings
      ? getEnabledThemes(catalogue, settings.backgrounds.themes, knownThemes)
      : [];
  const newThemes = catalogue ? getNewThemes(catalogue, knownThemes) : [];
  const isOpen = activeModal === Modals.backgrounds;
  /*
   * Opening the picker makes new themes known, so the list taken as it opens
   * keeps their badges for as long as it stays open.
   */
  const [opened, setOpened] = useState({ isOpen, newThemes });

  if (opened.isOpen !== isOpen) {
    setOpened({ isOpen, newThemes: isOpen ? newThemes : opened.newThemes });
  }

  /*
   * New themes are on already. Once seen they're no longer new, so a picked
   * selection takes them in to keep them on. And they're worth a celebration.
   */
  const markNewThemesSeen = useEffectEvent(() => {
    if (newThemes.length === 0) {
      return;
    }

    const picked = settings?.backgrounds.themes ?? [];

    void setBackgroundSettings({
      themes: picked.length > 0 ? selected : [],
      knownThemes: [...knownThemes, ...newThemes],
    });

    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      void import("@/src/services/easterEggs/effects/confetti").then(
        ({ throwConfetti }) => throwConfetti(),
      );
    }
  });

  useEffect(() => {
    if (isOpen) {
      markNewThemesSeen();
    }
  }, [isOpen]);
  const localCount =
    themes.find((theme) => theme.id === LOCAL_THEME)?.count ?? 0;
  const photoCount = themes
    .filter((theme) => selected.includes(theme.id))
    .reduce((sum, theme) => sum + theme.count, 0);

  const checkForNewPhotos = async () => {
    const known = new Set(remoteCatalogue?.images.map((image) => image.id));
    const fresh = await refresh();
    const added =
      fresh?.images.filter((image) => !known.has(image.id)).length ?? 0;

    if (!fresh) {
      setRefreshResult("Couldn't connect");
    } else {
      setRefreshResult(
        added > 0
          ? `${added} new ${added === 1 ? "photo" : "photos"}`
          : "Up to date",
      );
    }

    setTimeout(() => setRefreshResult(null), 4000);
  };

  const toggle = (id: string) => {
    const isOn = selected.includes(id);
    const name = themes.find((theme) => theme.id === id)?.name ?? "Theme";

    void setBackgroundSettings(
      {
        themes: isOn
          ? selected.filter((themeId) => themeId !== id)
          : [...selected, id],
      },
      `${name} ${isOn ? "off" : "on"}`,
    );
  };

  useKeyPress(hotkeys.b, () => {
    // An easter egg has the photo: its own modal says so, instead of the picker.
    const modal = activeEgg ? Modals.easterEgg : Modals.backgrounds;

    if (activeModal === modal) {
      closeModal();
    } else {
      if (!activeEgg) {
        completeTip("backgrounds");
      }

      setActiveModal(modal);
    }
  });

  return (
    <Modal
      isVisible={isOpen}
      onClose={closeModal}
      title="Backgrounds"
      className="max-w-3xl"
      footer={
        <div className="flex items-center justify-between gap-2 pt-4">
          <p className="text-sm text-gray-700">
            {catalogue && `Showing ${photoCount} photos · `}
            <Button
              label={
                isRefreshing
                  ? "Checking…"
                  : (refreshResult ?? "Check for new photos")
              }
              variant={buttonVariants.inline}
              disabled={isRefreshing}
              onClick={checkForNewPhotos}
            />
          </p>
          <div className="flex items-center gap-2">
            {catalogue && selected.length < themes.length && (
              <Button
                label="All backgrounds"
                variant={buttonVariants.secondary}
                onClick={() =>
                  void setBackgroundSettings(
                    { themes: [] },
                    "All backgrounds on",
                  )
                }
              />
            )}
            <Button label="Done" onClick={closeModal} />
          </div>
        </div>
      }
    >
      {!remoteCatalogue && (
        <p className="mb-4 text-sm text-gray-700">
          Backgrounds couldn&apos;t be loaded. Check your connection and try
          again.
        </p>
      )}
      <QuickSettings
        ids={["photos.photoChange"]}
        onOpenAll={() => openSettingsSection("photos")}
        className="mt-4"
      />
      {/* Adds and manages: the photos modal does both. */}
      <button
        type="button"
        onClick={() => openModal(Modals.localPhotos)}
        className="flex w-full items-center gap-3 rounded-xl bg-black/5 px-3 py-2 text-left ring-sky-500 duration-150 hover:bg-sky-500/10 hover:text-sky-700 focus-visible:ring-2 focus-visible:outline-hidden active:scale-99"
      >
        <PlusIcon className="size-5 shrink-0" />
        <span className="flex flex-col">
          <span className="text-sm font-semibold">Add your own photos</span>
          <span className="text-xs text-gray-600">
            {localCount > 0
              ? `Or manage the ${localCount} you've added.`
              : "From your computer. They stay in this browser."}
          </span>
        </span>
      </button>
      <div className="mt-3 divide-y overflow-hidden rounded-xl border">
        {themes.map((theme) => (
          <ThemeContextMenu
            key={theme.id}
            name={theme.name}
            isOn={selected.includes(theme.id)}
            isOnly={selected.length === 1 && selected[0] === theme.id}
            isAll={selected.length === themes.length}
            onToggle={() => toggle(theme.id)}
            onOnly={() =>
              void setBackgroundSettings(
                { themes: [theme.id] },
                `Only ${theme.name}`,
              )
            }
            onAll={() =>
              void setBackgroundSettings({ themes: [] }, "All backgrounds on")
            }
          >
            <BackgroundRow
              name={theme.name}
              blurb={
                theme.id === LOCAL_THEME ? "Only in this browser" : theme.blurb
              }
              count={theme.count}
              covers={theme.covers}
              isSelected={selected.includes(theme.id)}
              isNew={opened.newThemes.includes(theme.id)}
              isLocked={selected.length === 1 && selected[0] === theme.id}
              onClick={() => toggle(theme.id)}
            />
          </ThemeContextMenu>
        ))}
      </div>
    </Modal>
  );
};

export default BackgroundsModal;
