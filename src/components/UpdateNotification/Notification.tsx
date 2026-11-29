import { lazy, Suspense, useState } from "react";

import { useNotifications } from "@/src/hooks/useNotification";
import { Settings } from "@/src/services/settings/types";

// Sonner loads with the first notification, not with the page.
const NotificationToaster = lazy(() => import("./NotificationToaster"));

type Props = {
  settings: Settings;
};

/** An update, an error reports nudge, a feedback ask and a tip: up to two, stacked. */
const Notification = ({ settings }: Props) => {
  const { kinds, tip, hide } = useNotifications(settings);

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
      <NotificationToaster kinds={kinds} tip={tip} onHide={hide} />
    </Suspense>
  );
};

export default Notification;
