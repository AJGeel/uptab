import { runtime } from "webextension-polyfill";

import { buildFeedbackUrl } from "@/src/services/feedback/feedbackUrl";

import NotificationCard, { notificationActionStyles } from "./NotificationCard";
import UpTabIcon from "../ui/UpTabIcon";

type Props = {
  onHide: () => void;
};

/** Looks like the update notification: a nudge every few months to give feedback. */
const FeedbackNotification = ({ onHide }: Props) => (
  <NotificationCard onHide={onHide}>
    <a
      className={notificationActionStyles}
      href={buildFeedbackUrl(
        runtime.getManifest().version,
        navigator.userAgent,
      )}
      target="_blank"
      rel="noopener noreferrer"
    >
      <UpTabIcon weight="duotone" className="size-5 shrink-0" />
      Enjoying UpTab? Tell me what you think!
    </a>
  </NotificationCard>
);

export default FeedbackNotification;
