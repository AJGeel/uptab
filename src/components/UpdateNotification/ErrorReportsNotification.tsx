import { BugBeetleIcon } from "@phosphor-icons/react";

import { useModalStore } from "@/src/hooks/stores/useModalStore";

import NotificationCard, { notificationActionStyles } from "./NotificationCard";

type Props = {
  onHide: () => void;
};

/**
 * Looks like the feedback ask. Clicking it opens the error reports switch and
 * leaves the nudge up: only Close ends it, for good.
 */
const ErrorReportsNotification = ({ onHide }: Props) => {
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );

  return (
    <NotificationCard onHide={onHide}>
      <button
        className={notificationActionStyles}
        onClick={() => openSettingsSection("appearance", "errorReports")}
      >
        <BugBeetleIcon weight="duotone" className="size-5 shrink-0" />
        Help me fix bugs! Want to send error reports?
      </button>
    </NotificationCard>
  );
};

export default ErrorReportsNotification;
