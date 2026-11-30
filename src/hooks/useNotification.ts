import { QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo } from "react";

import { tips } from "@/src/components/UpdateNotification/tips";
import { useNotificationStore } from "@/src/hooks/stores/useNotificationStore";
import { getCalendarUrl } from "@/src/services/calendar/calendarConnection";
import {
  getErrorReportsNudgedAt,
  isErrorReportsNudgeDue,
  setErrorReportsNudged,
} from "@/src/services/errorReportsNudge";
import {
  getFeedbackHistory,
  isFeedbackDue,
  setFeedbackAsked,
} from "@/src/services/feedbackPrompt/feedbackSchedule";
import { Settings } from "@/src/services/settings/types";
import { getCompletedTips, TipId } from "@/src/services/tips/completeTip";
import {
  getNextTip,
  getTipHistory,
  isTipTab,
  setTipShown,
  TipHistory,
} from "@/src/services/tips/tipSchedule";
import { getUpdateNotification } from "@/src/services/updateNotification/getUpdateNotification";
import { setUpdateNotification } from "@/src/services/updateNotification/setUpdateNotification";

export type NotificationKind = "update" | "errorReports" | "feedback" | "tip";

const queryKey = ["notification"];

type NotificationData = {
  hasUpdate: boolean;
  feedback: Awaited<ReturnType<typeof getFeedbackHistory>>;
  errorReportsNudgedAt: Awaited<ReturnType<typeof getErrorReportsNudgedAt>>;
  tips: TipHistory;
  tipsCompleted: TipId[];
  /** For the tip about connecting one. */
  isCalendarConnected: boolean;
};

/** What decides which notifications show. Shared, so hiding one in one place hides it everywhere. */
export const useNotificationData = () =>
  useQuery({
    queryKey,
    queryFn: async (): Promise<NotificationData> => ({
      hasUpdate: !!(await getUpdateNotification()).newUpdate,
      feedback: await getFeedbackHistory(),
      errorReportsNudgedAt: await getErrorReportsNudgedAt(),
      tips: await getTipHistory(),
      tipsCompleted: await getCompletedTips(),
      isCalendarConnected: !!(await getCalendarUrl()),
    }),
    staleTime: Infinity,
    networkMode: "always",
  });

/** Ends a notification: here straight away, and saved for the next tabs. A tip isn't: it ends with its tab. */
const hideNotification = (
  queryClient: QueryClient,
  kind: Exclude<NotificationKind, "tip">,
) => {
  const now = Date.now();

  queryClient.setQueryData<NotificationData>(
    queryKey,
    (data) =>
      data && {
        ...data,
        hasUpdate: kind === "update" ? false : data.hasUpdate,
        errorReportsNudgedAt:
          kind === "errorReports" ? now : data.errorReportsNudgedAt,
        feedback:
          kind === "feedback"
            ? { ...data.feedback, askedAt: now }
            : data.feedback,
      },
  );

  if (kind === "update") {
    setUpdateNotification(false);
  } else if (kind === "errorReports") {
    void setErrorReportsNudged();
  } else {
    void setFeedbackAsked();
  }
};

/** Ends the update notification, for reading the notes. */
export const useDismissUpdate = () => {
  const queryClient = useQueryClient();

  return () => hideNotification(queryClient, "update");
};

/** In the order they're stacked, the first on top. */
const PRIORITY: NotificationKind[] = [
  "update",
  "errorReports",
  "feedback",
  "tip",
];

/** At most this many in a tab. */
const MAX_SHOWN = 2;

/**
 * The notifications this tab shows: an update, a nudge about error reports,
 * a feedback ask and, in about one tab in four, a tip. All but the tip keep
 * showing in new tabs until they're closed; the tips take turns. Picked once,
 * when the tab opens: closing one doesn't bring up the next, and one that
 * comes due later waits for the next tab.
 */
export const useNotifications = (settings: Settings) => {
  const queryClient = useQueryClient();
  const { data } = useNotificationData();

  const nextTip = useMemo(
    () =>
      data &&
      getNextTip(
        tips.filter(({ isSecret }) => !isSecret),
        { shown: data.tips, completed: data.tipsCompleted },
        {
          settings,
          isCalendarConnected: data.isCalendarConnected,
        },
      ),
    [data, settings],
  );

  const due = useMemo(() => {
    if (!data) {
      return undefined;
    }

    const isDue = (kind: NotificationKind) => {
      if (kind === "update") {
        return settings.sidebar.showUpdates && data.hasUpdate;
      }

      if (kind === "errorReports") {
        return isErrorReportsNudgeDue({
          nudgedAt: data.errorReportsNudgedAt,
          firstSeenAt: data.feedback.firstSeenAt,
          isEnabled: settings.privacy.errorReporting,
        });
      }

      if (kind === "feedback") {
        return isFeedbackDue(data.feedback, settings.sidebar.feedbackFrequency);
      }

      return settings.sidebar.showTips && isTipTab && !!nextTip;
    };

    return PRIORITY.filter(isDue);
  }, [data, settings, nextTip]);

  const picked = useNotificationStore((state) => state.picked);
  const setPicked = useNotificationStore((state) => state.setPicked);
  const closeTip = useNotificationStore((state) => state.closeTip);
  const isTipForced = useNotificationStore((state) => state.isTipForced);

  useEffect(() => {
    if (due && !picked) {
      const tipOnly: NotificationKind[] = nextTip ? ["tip"] : [];
      const kinds = isTipForced ? tipOnly : due.slice(0, MAX_SHOWN);
      const tipId = kinds.includes("tip") ? nextTip?.id : undefined;

      setPicked({ kinds, tipId });

      // Shown is what counts, closed or not: the next tab gets the next one.
      if (tipId) {
        void setTipShown(tipId);
      }
    }
  }, [due, picked, setPicked, nextTip, isTipForced]);

  const kinds = useMemo(
    () =>
      picked?.kinds.filter((kind) =>
        // The tip picked stays until it's closed, whichever tip is next.
        kind === "tip"
          ? settings.sidebar.showTips && !picked.isTipClosed
          : due?.includes(kind),
      ) ?? [],
    [picked, due, settings],
  );

  const hide = useCallback(
    (kind: NotificationKind) =>
      kind === "tip" ? closeTip() : hideNotification(queryClient, kind),
    [queryClient, closeTip],
  );

  return {
    kinds,
    tip: tips.find(({ id }) => id === picked?.tipId),
    hide,
  };
};
