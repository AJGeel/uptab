import {
  ComponentType,
  CSSProperties,
  ReactElement,
  useEffect,
  useRef,
} from "react";
import { Toaster, toast } from "sonner";

import { NotificationKind } from "@/src/hooks/useNotification";
import { useCompletedTips } from "@/src/services/tips/completeTip";

import ErrorReportsNotification from "./ErrorReportsNotification";
import FeedbackNotification from "./FeedbackNotification";
import NotificationContextMenu from "./NotificationContextMenu";
import TipNotification from "./TipNotification";
import { Tip } from "./tips";
import UpdateNotification from "./UpdateNotification";

const TOASTER_ID = "notifications";

const cards: Record<
  Exclude<NotificationKind, "tip">,
  ComponentType<{ onHide: () => void }>
> = {
  update: UpdateNotification,
  errorReports: ErrorReportsNotification,
  feedback: FeedbackNotification,
};

type Props = {
  kinds: NotificationKind[];
  /** The tip, when one of the kinds is a tip. */
  tip?: Tip;
  onHide: (kind: NotificationKind) => void;
};

/**
 * The notifications, stacked in the top right corner until they're closed.
 * Its own Sonner, apart from the toasts in the bottom right. Under the sidebar
 * and the modals, which used to hide them too.
 */
const NotificationToaster = ({ kinds, tip, onHide }: Props) => {
  /** By toast id: the kind, or the tip's own id, so another tip is another card. */
  const shownRef = useRef(new Set<string>());
  // A tip done while it shows: spread out, so it's not behind another, and over the modals.
  const isCelebrating = useCompletedTips(
    ({ completed }) =>
      !!tip && kinds.includes("tip") && completed.includes(tip.id),
  );

  // After the Toaster's own effect: Sonner drops what's sent before it listens.
  useEffect(() => {
    const idOf = (kind: NotificationKind) =>
      kind === "tip" ? `tip:${tip?.id}` : kind;
    const ids = kinds.map(idOf);

    // The newest goes on top: sent last to first, the first ends up there.
    for (const kind of [...kinds].reverse()) {
      const id = idOf(kind);

      if (shownRef.current.has(id)) {
        continue;
      }

      const hide = () => onHide(kind);
      let card: ReactElement;

      if (kind === "tip") {
        if (!tip) {
          continue;
        }

        card = <TipNotification tip={tip} onHide={hide} />;
      } else {
        const Card = cards[kind];

        card = <Card onHide={hide} />;
      }

      shownRef.current.add(id);
      toast.custom(() => card, {
        id,
        toasterId: TOASTER_ID,
        duration: Infinity,
        // Swiped away, it would be back in the next tab.
        dismissible: false,
      });
    }

    // Closed, or no longer due: the What's New modal was read, say.
    for (const id of shownRef.current) {
      if (!ids.includes(id)) {
        shownRef.current.delete(id);
        toast.dismiss(id);
      }
    }
  }, [kinds, tip, onHide]);

  return (
    <NotificationContextMenu>
      <Toaster
        id={TOASTER_ID}
        position="top-right"
        offset={24}
        visibleToasts={2}
        expand={isCelebrating}
        // All as wide, and for the cards to tell when they're stacked behind the front one.
        toastOptions={{ className: "group/toast w-(--width)" }}
        style={
          {
            fontFamily: "inherit",
            "--width": "400px",
            zIndex: isCelebrating ? 40 : 15,
          } as CSSProperties
        }
      />
    </NotificationContextMenu>
  );
};

export default NotificationToaster;
