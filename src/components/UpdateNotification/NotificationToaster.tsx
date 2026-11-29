import { ComponentType, CSSProperties, useEffect, useRef } from "react";
import { Toaster, toast } from "sonner";

import { NotificationKind } from "@/src/hooks/useNotification";

import ErrorReportsNotification from "./ErrorReportsNotification";
import FeedbackNotification from "./FeedbackNotification";
import UpdateNotification from "./UpdateNotification";

const TOASTER_ID = "notifications";

const cards: Record<NotificationKind, ComponentType<{ onHide: () => void }>> = {
  update: UpdateNotification,
  errorReports: ErrorReportsNotification,
  feedback: FeedbackNotification,
};

type Props = {
  kinds: NotificationKind[];
  onHide: (kind: NotificationKind) => void;
};

/**
 * The notifications, stacked in the top right corner until they're closed.
 * Its own Sonner, apart from the toasts in the bottom right. Under the sidebar
 * and the modals, which used to hide them too.
 */
const NotificationToaster = ({ kinds, onHide }: Props) => {
  const shownRef = useRef(new Set<NotificationKind>());

  // After the Toaster's own effect: Sonner drops what's sent before it listens.
  useEffect(() => {
    // The newest goes on top: sent last to first, the first ends up there.
    for (const kind of [...kinds].reverse()) {
      if (shownRef.current.has(kind)) {
        continue;
      }

      const Card = cards[kind];

      shownRef.current.add(kind);
      toast.custom(() => <Card onHide={() => onHide(kind)} />, {
        id: kind,
        toasterId: TOASTER_ID,
        duration: Infinity,
        // Swiped away, it would be back in the next tab.
        dismissible: false,
      });
    }

    // Closed, or no longer due: the What's New modal was read, say.
    for (const kind of shownRef.current) {
      if (!kinds.includes(kind)) {
        shownRef.current.delete(kind);
        toast.dismiss(kind);
      }
    }
  }, [kinds, onHide]);

  return (
    <Toaster
      id={TOASTER_ID}
      position="top-right"
      offset={24}
      visibleToasts={2}
      // All as wide, and for the cards to tell when they're stacked behind the front one.
      toastOptions={{ className: "group/toast w-(--width)" }}
      style={
        {
          fontFamily: "inherit",
          "--width": "400px",
          zIndex: 15,
        } as CSSProperties
      }
    />
  );
};

export default NotificationToaster;
