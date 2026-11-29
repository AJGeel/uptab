import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react";
import { useIsRestoring } from "@tanstack/react-query";
import { useEffect } from "react";

import {
  Modals as ModalIds,
  useModalStore,
} from "@/src/hooks/stores/useModalStore";
import { useAccent } from "@/src/hooks/useAccent";
import { useEasterEggs } from "@/src/hooks/useEasterEggs";
import useKeyPress, { isEditableElement } from "@/src/hooks/useKeyPress";
import { useNewThemes, useRecordKnownThemes } from "@/src/hooks/useKnownThemes";
import { usePhotoTone } from "@/src/hooks/usePhotoTone";
import { useRandomBackground } from "@/src/hooks/useRandomBackground/useRandomBackground";
import { useSettings } from "@/src/hooks/useSettings";
import { useTheme } from "@/src/hooks/useTheme";
import { eggs } from "@/src/services/easterEggs/eggs";
import { hotkeys } from "@/src/services/hotkeys/hotkeys";
import { cn } from "@/src/utils";

import { BOOKMARK_SEARCH_ID } from "../Bookmarks/partials/SearchBookmarks";
import InfoWidget from "../InfoWidget/InfoWidget";
import BarButton from "./partials/BarButton";
import PhotoContextMenu from "./partials/PhotoContextMenu";
import { ActiveHotkeyIndicator } from "../Modals/HotkeysModal/partials/ActiveHotkeyIndicator";
import Modals from "../Modals/Modals";
import Sidebar from "../Sidebar/Sidebar";
import { Background } from "../ui/Background";
import Notification from "../UpdateNotification/Notification";

const Homescreen = () => {
  const {
    data: settings,
    isPending,
    toggleSidebarSetting,
    setSidebarOpen,
  } = useSettings();
  const isRestoring = useIsRestoring();
  const activeModal = useModalStore((state) => state.activeModal);
  const { activeBg, onError, browse } = useRandomBackground();
  const egg = useEasterEggs();
  // Shown on the Backgrounds button until the picker is opened.
  const hasNewThemes = useNewThemes().length > 0;
  const setActiveModal = useModalStore((state) => state.setActiveModal);
  const settingsSection = useModalStore((state) => state.settingsSection);
  const closeModal = useModalStore((state) => state.closeModal);
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );
  // An easter egg takes over the photo, and its credit.
  const bg = egg ? eggs[egg].background : activeBg;
  // Unknown until the photo is picked: the widget waits, so its colours don't switch.
  const { textColor } = usePhotoTone(bg?.tone);
  const showCredit = settings?.homescreen.showPhotoCredit && bg?.author;

  const isSidebarOpen = settings?.sidebar?.isOpen;
  // An easter egg has the photo: the photo controls explain that instead.
  const eggTooltip = "You found an easter egg!";
  const showEgg = () => setActiveModal(ModalIds.easterEgg);

  useKeyPress(hotkeys.backslash, () => toggleSidebarSetting("isOpen"));
  useKeyPress(hotkeys.slash, (event) => {
    // Without the bookmarks card there's nothing to search, and the setting wins.
    if (activeModal || !settings?.sidebar.showBookmarks) {
      return;
    }

    // Or the slash itself would be typed into the box.
    event.preventDefault();

    const focusSearch = () =>
      document.getElementById(BOOKMARK_SEARCH_ID)?.focus();

    // Already open: focus now, so what's typed right after the slash isn't lost.
    if (isSidebarOpen) {
      focusSearch();
      return;
    }

    void setSidebarOpen(true);
    // A closed sidebar can only take focus once it's open and no longer inert.
    setTimeout(focusSearch, 50);
  });

  // The last step of Esc: with nothing else to close, it closes the sidebar.
  useEffect(() => {
    if (!isSidebarOpen || activeModal) {
      return;
    }

    const closeSidebar = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !isEditableElement(event.target)
      ) {
        void setSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", closeSidebar);

    return () => window.removeEventListener("keydown", closeSidebar);
  }, [isSidebarOpen, activeModal, setSidebarOpen]);
  useKeyPress(hotkeys.l, () => {
    if (!activeModal) {
      openSettingsSection("appearance");
    } else if (
      activeModal === ModalIds.settings &&
      settingsSection === "appearance"
    ) {
      closeModal();
    }
  });
  // An easter egg has the photo, so the arrows leave the pick alone.
  useKeyPress("ArrowRight", () => {
    if (!egg) {
      browse(1);
    }
  });
  useKeyPress("ArrowLeft", () => {
    if (!egg) {
      browse(-1);
    }
  });
  useAccent();
  useTheme();
  useRecordKnownThemes();

  // The saved weather comes with the restore: shown before it, it would show loading first.
  if (isPending || isRestoring) {
    return <></>;
  }

  return (
    <>
      <Modals />
      <ActiveHotkeyIndicator />
      <div className="relative flex size-full max-h-screen min-h-screen items-stretch overflow-hidden">
        <Sidebar
          isExpanded={!!isSidebarOpen}
          setIsExpanded={() => toggleSidebarSetting("isOpen")}
        />
        <PhotoContextMenu photoTheme={activeBg?.theme} onBrowse={browse}>
          <Background
            src={bg?.src}
            onError={onError}
            alt={
              bg?.author ? `A great photo by ${bg.author}` : "Background photo"
            }
            className={cn(
              "flex flex-1 flex-col bg-cover bg-center duration-500",
              isSidebarOpen && "scale-105",
            )}
          >
            {settings?.homescreen?.showInfoWidget && (
              <InfoWidget
                settingId="homescreen.showInfoWidget"
                inert={isSidebarOpen}
                className={cn(
                  // Only the slide away fades: the colours change in one step.
                  "p-6 pb-16 pl-20 text-black transition-[translate,opacity] duration-500",
                  // Text on the photo in either theme, so the weather icon follows: dark on a light photo, white on a dark one.
                  textColor === "light"
                    ? "[--color-black:oklch(96%_0.006_264)] [--widget-hover:rgb(0_0_0/0.35)] [&_img]:invert"
                    : "[--color-black:#020e2c] dark:[&_img]:invert-0",
                  isSidebarOpen &&
                    "pointer-events-none translate-x-40 opacity-0",
                  !textColor && "opacity-0",
                )}
              />
            )}
            {settings && (
              <div
                inert={isSidebarOpen}
                className={cn(
                  "absolute top-6 right-6 w-max max-w-md duration-500",
                  isSidebarOpen &&
                    "pointer-events-none translate-x-40 opacity-0",
                )}
              >
                <Notification
                  variant="floating"
                  showUpdates={settings.sidebar.showUpdates}
                  feedbackFrequency={settings.sidebar.feedbackFrequency}
                  isErrorReportingOn={settings.privacy.errorReporting}
                />
              </div>
            )}
            <div
              className={cn(
                "pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-scrim/50 to-transparent duration-500",
                isSidebarOpen && "opacity-0",
              )}
            />
            <div className="relative mt-auto self-start p-2">
              <div
                inert={isSidebarOpen}
                className={cn(
                  "flex items-center gap-1 rounded-2xl p-1 text-white opacity-100 duration-500 text-shadow-md text-shadow-scrim/20 focus-within:bg-scrim/30 focus-within:opacity-100 hover:bg-scrim/30 hover:opacity-100",
                  isSidebarOpen &&
                    "pointer-events-none translate-x-40 opacity-0",
                )}
              >
                {settings?.homescreen.showBackgroundsButton && (
                  <div
                    data-setting="photos.backgrounds photos.photoChange homescreen.showBackgroundsButton"
                    className="flex items-center gap-1 rounded-xl"
                  >
                    <BarButton
                      aria-label="Previous background"
                      tooltip={egg ? eggTooltip : "Previous photo (←)"}
                      className="active:scale-90"
                      onClick={() => (egg ? showEgg() : browse(-1))}
                    >
                      <CaretLeftIcon className="size-4 drop-shadow-md drop-shadow-scrim/20" />
                    </BarButton>
                    <BarButton
                      tooltip={
                        egg
                          ? eggTooltip
                          : hasNewThemes
                            ? "New backgrounds to choose from (B)"
                            : "Choose backgrounds (B)"
                      }
                      className="relative flex items-center gap-2 px-3 text-shadow-md text-shadow-scrim/20 active:scale-95"
                      onClick={() =>
                        egg ? showEgg() : setActiveModal(ModalIds.backgrounds)
                      }
                    >
                      Backgrounds
                      {/* On the corner, so it doesn't push the photo credit along when it appears. */}
                      {hasNewThemes && !egg && (
                        <span className="absolute -top-2 -right-2 rounded-full bg-sky-500 px-1.5 text-xs leading-5 font-medium text-white text-shadow-none">
                          New
                        </span>
                      )}
                    </BarButton>
                    <BarButton
                      aria-label="Next background"
                      tooltip={egg ? eggTooltip : "Next photo (→)"}
                      className="active:scale-90"
                      onClick={() => (egg ? showEgg() : browse(1))}
                    >
                      <CaretRightIcon className="size-4 drop-shadow-md drop-shadow-scrim/20" />
                    </BarButton>
                  </div>
                )}
                {showCredit &&
                  (bg.link ? (
                    <a
                      href={bg.link}
                      data-setting="homescreen.showPhotoCredit"
                      className="mr-1 ml-3 rounded-xl p-2 px-3 duration-150 text-shadow-md text-shadow-scrim/20 hover:bg-white/15 active:scale-95"
                    >
                      Photo by {bg.author}
                    </a>
                  ) : (
                    <p
                      data-setting="homescreen.showPhotoCredit"
                      className="mr-1 ml-3 p-2 px-3 text-shadow-md text-shadow-scrim/20"
                    >
                      Photo by {bg.author}
                    </p>
                  ))}
              </div>
            </div>
            {settings?.homescreen.showPreferencesButton && (
              <div className="absolute right-0 bottom-0 p-2">
                <div
                  inert={isSidebarOpen}
                  data-setting="homescreen.showPreferencesButton"
                  className={cn(
                    "rounded-2xl p-1 text-white duration-500 text-shadow-md text-shadow-scrim/20 focus-within:bg-scrim/30 hover:bg-scrim/30",
                    isSidebarOpen &&
                      "pointer-events-none translate-x-40 opacity-0",
                  )}
                >
                  <BarButton
                    tooltip="Edit preferences (P)"
                    className="flex items-center gap-2 px-3 text-shadow-md text-shadow-scrim/20 active:scale-95"
                    onClick={() =>
                      openSettingsSection("homescreen", "preferencesButton")
                    }
                  >
                    Edit preferences
                  </BarButton>
                </div>
              </div>
            )}
          </Background>
        </PhotoContextMenu>
      </div>
    </>
  );
};

export default Homescreen;
