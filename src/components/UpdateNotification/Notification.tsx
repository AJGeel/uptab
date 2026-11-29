import { lazy, Suspense, useState } from "react";

import { useNotifications } from "@/src/hooks/useNotification";
import { FeedbackFrequency } from "@/src/services/settings/types";

// Sonner loads with the first notification, not with the page.
const NotificationToaster = lazy(() => import("./NotificationToaster"));

type Props = {
  showUpdates: boolean;
  feedbackFrequency: FeedbackFrequency;
  isErrorReportingOn: boolean;
};

/** An update, an error reports nudge and a feedback ask: up to two, stacked. */
const Notification = ({
  showUpdates,
  feedbackFrequency,
  isErrorReportingOn,
}: Props) => {
  const { kinds, hide } = useNotifications({
    showUpdates,
    feedbackFrequency,
    isErrorReportingOn,
  });

  // Kept once loaded, so the last one closed still animates out.
  const [isLoaded, setIsLoaded] = useState(false);

  if (kinds.length > 0 && !isLoaded) {
    setIsLoaded(true);
  }

  if (!isLoaded) {
    return null;
  }

  return (
    <Suspense>
      <NotificationToaster kinds={kinds} onHide={hide} />
    </Suspense>
  );
};

export default Notification;
