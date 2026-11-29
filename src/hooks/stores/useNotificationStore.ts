import { create } from "zustand";

import { TipId } from "../../services/tips/completeTip";
import { NotificationKind } from "../useNotification";

type Picked = {
  kinds: NotificationKind[];
  /** The tip, when one of them is a tip. */
  tipId?: TipId;
  /** Closed tips end with the tab: nothing's saved. */
  isTipClosed?: boolean;
};

type State = {
  /** The notifications this tab picked when it opened. */
  picked?: Picked;
  /** Set by the dev tools: the next pick is the next tip, and nothing else. */
  isTipForced: boolean;
};

type Actions = {
  setPicked: (picked: Picked) => void;
  closeTip: () => void;
  /** For the dev tools in settings: picks again, from what's due now. */
  pickAgain: (options?: { isTipForced?: boolean }) => void;
};

export const useNotificationStore = create<State & Actions>((set) => ({
  picked: undefined,
  isTipForced: false,
  setPicked: (picked) => set({ picked }),
  closeTip: () =>
    set(({ picked }) => ({
      picked: picked && { ...picked, isTipClosed: true },
    })),
  pickAgain: ({ isTipForced = false } = {}) =>
    set({ picked: undefined, isTipForced }),
}));
