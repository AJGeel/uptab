import { QueryClient, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo } from "react";

import { useNotificationStore } from "@/src/hooks/stores/useNotificationStore";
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
import { FeedbackFrequency } from "@/src/services/settings/types";
import { getUpdateNotification } from "@/src/services/updateNotification/getUpdateNotification";
import { setUpdateNotification } from "@/src/services/updateNotification/setUpdateNotification";

export type NotificationKind = "update" | "errorReports" | "feedback";

type Options = {
  showUpdates: boolean;
  feedbackFrequency: FeedbackFrequency;
  isErrorReportingOn: boolean;
};

const queryKey = ["notification"];

type NotificationData = {
  hasUpdate: boolean;
  feedback: Awaited<ReturnType<typeof getFeedbackHistory>>;
  errorReportsNudgedAt: Awaited<ReturnType<typeof getErrorReportsNudgedAt>>;
};

/** What decides which notifications show. Shared, so hiding one in one place hides it everywhere. */
export const useNotificationData = () =>
  useQuery({
    queryKey,
    queryFn: async (): Promise<NotificationData> => ({
      hasUpdate: !!(await getUpdateNotification()).newUpdate,
      feedback: await getFeedbackHistory(),
      errorReportsNudgedAt: await getErrorReportsNudgedAt(),
    }),
    staleTime: Infinity,
    networkMode: "always",
  });

/** Ends a notification: here straight away, and saved for the next tabs. */
const hideNotification = (queryClient: QueryClient, kind: NotificationKind) => {
  const now = Date.now();

  queryClient.setQueryData<NotificationData>(
    queryKey,
    (data) =>
      data && {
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
const PRIORITY: NotificationKind[] = ["update", "errorReports", "feedback"];

/** At most this many in a tab. */
const MAX_SHOWN = 2;

/**
 * The notifications this tab shows: an update, a nudge about error reports
 * and a feedback ask, each while it's due. Each keeps showing in new tabs
 * until it's closed. Picked once, when the tab opens: closing one doesn't
 * bring up the next, and one that comes due later waits for the next tab.
 */
export const useNotifications = ({
  showUpdates,
  feedbackFrequency,
  isErrorReportingOn,
}: Options) => {
  const queryClient = useQueryClient();
  const { data } = useNotificationData();

  const due = useMemo(() => {
    if (!data) {
      return undefined;
    }

    const isDue = (kind: NotificationKind) => {
      if (kind === "update") {
        return showUpdates && data.hasUpdate;
      }

      if (kind === "errorReports") {
        return isErrorReportsNudgeDue({
          nudgedAt: data.errorReportsNudgedAt,
          firstSeenAt: data.feedback.firstSeenAt,
          isEnabled: isErrorReportingOn,
        });
      }

      return isFeedbackDue(data.feedback, feedbackFrequency);
    };

    return PRIORITY.filter(isDue);
  }, [data, showUpdates, feedbackFrequency, isErrorReportingOn]);

  const picked = useNotificationStore((state) => state.picked);
  const setPicked = useNotificationStore((state) => state.setPicked);

  useEffect(() => {
    if (due && !picked) {
      setPicked(due.slice(0, MAX_SHOWN));
    }
  }, [due, picked, setPicked]);

  const kinds = useMemo(
    () => picked?.filter((kind) => due?.includes(kind)) ?? [],
    [picked, due],
  );

  const hide = useCallback(
    (kind: NotificationKind) => hideNotification(queryClient, kind),
    [queryClient],
  );

  return { kinds, hide };
};
