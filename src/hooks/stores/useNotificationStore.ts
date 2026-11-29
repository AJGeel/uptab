import { create } from "zustand";

import { NotificationKind } from "../useNotification";

type State = {
  /** The notifications this tab picked when it opened. */
  picked?: NotificationKind[];
};

type Actions = {
  setPicked: (picked: NotificationKind[]) => void;
  /** For the dev tools in settings: picks again, from what's due now. */
  pickAgain: () => void;
};

export const useNotificationStore = create<State & Actions>((set) => ({
  picked: undefined,
  setPicked: (picked) => set({ picked }),
  pickAgain: () => set({ picked: undefined }),
}));
