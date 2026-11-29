import { ComponentType, useEffect, useState } from "react";

import { useShortlinks } from "@/src/hooks/queries/useShortlinks";
import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import { useIdle } from "@/src/hooks/useIdle";
import { useNotificationData } from "@/src/hooks/useNotification";
import { useSettings } from "@/src/hooks/useSettings";
import { cn } from "@/src/utils";

import SidebarContextMenu from "./partials/SidebarContextMenu";
import { SidebarExpandButton } from "./partials/SidebarExpandButton";
import Bookmarks from "../Bookmarks/Bookmarks";
import InfoWidget from "../InfoWidget/InfoWidget";
import Button, { buttonVariants } from "../ui/Button";
import FeedbackPrompt from "../ui/FeedbackPrompt";
import Notification from "../UpdateNotification/Notification";

// With its drag and drop, loaded apart from the page.
let Shortlinks: ComponentType | undefined;

const loadShortlinks = async () => {
  Shortlinks ??= (await import("../Shortlinks/Shortlinks")).default;
};

export type Props = {
  isExpanded: boolean;
  setIsExpanded: (value: boolean) => void;
};

const Sidebar = ({ isExpanded, setIsExpanded }: Props) => {
  const { data: settings } = useSettings();
  const setActiveModal = useModalStore((state) => state.setActiveModal);
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );

  const { isPending: isNotificationPending } = useNotificationData();
  const { isPending: isShortlinksPending } = useShortlinks(
    !!settings?.sidebar.showShortlinks,
  );

  // Closed, it's off-screen: built once the page has settled, so the photo shows first.
  const isIdle = useIdle();
  const isWanted = isExpanded || isIdle;

  /*
   * Loaded by hand rather than with lazy(): a suspended column would show up to
   * 300 ms later than its code, as React holds back what it reveals.
   */
  const [hasShortlinks, setHasShortlinks] = useState(() => !!Shortlinks);
  const needsShortlinks = isWanted && !!settings?.sidebar.showShortlinks;

  useEffect(() => {
    if (!needsShortlinks || hasShortlinks) {
      return;
    }

    let isStale = false;

    loadShortlinks().then(() => {
      if (!isStale) {
        setHasShortlinks(true);
      }
    });

    return () => {
      isStale = true;
    };
  }, [needsShortlinks, hasShortlinks]);

  /*
   * Each of these arrives on its own and would push what's below it down. The
   * column waits for all of them, the shortlinks' code too, and then fades in
   * as one. A hidden card isn't fetched, so it isn't waited for. The bookmarks
   * card is the exception: it keeps its size, and its rows fill in later.
   */
  const isReady =
    !!settings &&
    isWanted &&
    !isNotificationPending &&
    !(
      settings.sidebar.showShortlinks &&
      (isShortlinksPending || !hasShortlinks)
    );

  return (
    <div
      data-setting="sidebar.isOpen"
      className={cn(
        "absolute top-0 left-0 z-20 h-screen w-full max-w-150 flex-1 bg-surface duration-500 [--widget-hover:color-mix(in_oklab,var(--color-black)_5%,transparent)]",
        isExpanded ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <SidebarExpandButton
        isExpanded={isExpanded}
        setIsExpanded={setIsExpanded}
      />
      {/* Off-screen while collapsed, so it's skipped by the keyboard and screen readers. */}
      <SidebarContextMenu
        inert={!isExpanded}
        className={cn(
          "flex h-full flex-col overflow-y-auto p-6 transition-opacity duration-200",
          !isReady && "opacity-0",
        )}
        onClose={() => setIsExpanded(false)}
      >
        {isReady && (
          <>
            <Notification
              showUpdates={settings.sidebar.showUpdates}
              feedbackFrequency={settings.sidebar.feedbackFrequency}
              isErrorReportingOn={settings.privacy.errorReporting}
            />
            {settings.sidebar.showInfoWidget && (
              <InfoWidget isSidebar settingId="sidebar.showInfoWidget" />
            )}
            {settings.sidebar.showShortlinks && Shortlinks && <Shortlinks />}
            {settings.sidebar.showBookmarks && <Bookmarks />}
          </>
        )}
        <div className="mt-auto flex items-center gap-2 pt-6 first:mt-0">
          <Button
            className="leading-normal first:mt-0"
            variant={buttonVariants.inline}
            onClick={() => openSettingsSection("sidebar")}
            label="Edit preferences"
          />
          <p>&middot;</p>
          <Button
            className="leading-normal first:mt-0"
            variant={buttonVariants.inline}
            onClick={() => setActiveModal(Modals.hotkey)}
            label="View hotkeys"
          />
          {settings?.sidebar.showFeedbackPrompt && (
            <>
              <p>&middot;</p>
              <FeedbackPrompt />
            </>
          )}
        </div>
      </SidebarContextMenu>
    </div>
  );
};

export default Sidebar;
