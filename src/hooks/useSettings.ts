import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { toastUndoable } from "../components/ui/toast";
import { LocationSettings } from "../services/location/types";
import { defaultSettings } from "../services/settings/defaultSettings";
import { editSettings } from "../services/settings/editSettings";
import { getSettings } from "../services/settings/getSettings";
import {
  diffSettings,
  revertSettings,
  SettingChange,
} from "../services/settings/revertSettings";
import {
  BackgroundSettings,
  Settings,
  SidebarSettings,
} from "../services/settings/types";
import { completeTip, tipsDoneBy } from "../services/tips/completeTip";
import { Revert } from "../utils/undoStack";

const SETTINGS_QUERY_KEY = ["settings"] as const;

/** Shared with the new tab, which starts reading the settings before it renders. */
export const settingsQuery = queryOptions({
  queryFn: async () => {
    const settings = await getSettings();

    return settings;
  },
  queryKey: SETTINGS_QUERY_KEY,
  // Reads local storage only, so don't pause while the browser is offline.
  networkMode: "always",
  /*
   * Every change goes through this hook, which updates the cache itself.
   * Without this, each component that shows up reads the settings again.
   */
  staleTime: Infinity,
});

export const useSettings = () => {
  const queryClient = useQueryClient();

  const { isPending, isError, data } = useQuery(settingsQuery);

  const editMutation = useMutation({
    mutationFn: async (newSettings: Settings) => {
      await editSettings(newSettings);
    },
    // Shown straight away, so that quick changes in a row build on each other.
    onMutate: async (newSettings) => {
      // A read that started before this change would land after it, and undo it.
      await queryClient.cancelQueries({ queryKey: SETTINGS_QUERY_KEY });
      queryClient.setQueryData(SETTINGS_QUERY_KEY, newSettings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SETTINGS_QUERY_KEY });
    },
  });

  const setSidebarOpen = async (to: boolean) => {
    if (!data) {
      return;
    }

    await editMutation.mutateAsync({
      ...data,
      sidebar: {
        ...data.sidebar,
        isOpen: to,
      },
    });
  };

  // Saves, then offers to undo the values it changed.
  const changeSettings = async (newSettings: Settings, label: string) => {
    const changes = data ? diffSettings(data, newSettings) : [];

    await editMutation.mutateAsync(newSettings);

    if (changes.length === 0) {
      return;
    }

    tipsDoneBy(changes).forEach(completeTip);

    toastUndoable(label, revert(changes, newSettings));
  };

  /** Puts back the values these changes made, and back again after. */
  const revert =
    (changes: SettingChange[], saved: Settings): Revert =>
    async () => {
      const current =
        queryClient.getQueryData<Settings>(SETTINGS_QUERY_KEY) ?? saved;
      const reverted = revertSettings(current, changes);

      if (reverted === current) {
        return false;
      }

      await queryClient.cancelQueries({ queryKey: SETTINGS_QUERY_KEY });
      queryClient.setQueryData(SETTINGS_QUERY_KEY, reverted);
      await editSettings(reverted);

      return revert(diffSettings(current, reverted), reverted);
    };

  /** With a label, a toast says what changed and can undo it. */
  const updateSettings = async (newSettings: Settings, label?: string) => {
    await (label
      ? changeSettings(newSettings, label)
      : editMutation.mutateAsync(newSettings));
  };

  const toggleSidebarSetting = async (
    key: keyof SidebarSettings,
    label?: string,
  ) => {
    if (!data) {
      return;
    }

    await updateSettings(
      {
        ...data,
        sidebar: {
          ...data.sidebar,
          [key]: !data.sidebar[key],
        },
      },
      label,
    );
  };

  const setBackgroundSettings = async (
    changes: Partial<BackgroundSettings>,
    label?: string,
  ) => {
    if (!data) {
      return;
    }

    await updateSettings(
      {
        ...data,
        backgrounds: { ...data.backgrounds, ...changes },
      },
      label,
    );
  };

  const setLocationSettings = async (
    location: LocationSettings,
    label?: string,
  ) => {
    if (!data) {
      return;
    }

    await updateSettings({ ...data, location }, label);
  };

  const setShowCalendarPrompt = async (to: boolean, label?: string) => {
    if (!data) {
      return;
    }

    await updateSettings(
      {
        ...data,
        calendar: { ...data.calendar, showConnectPrompt: to },
      },
      label,
    );
  };

  const resetDefaultSettings = async () => {
    // The themes seen in the picker aren't a preference: keep them.
    await changeSettings(
      {
        ...defaultSettings,
        backgrounds: {
          ...defaultSettings.backgrounds,
          knownThemes: data?.backgrounds.knownThemes ?? [],
        },
      },
      "Preferences reset",
    );
  };

  return {
    isPending,
    isError,
    data,
    toggleSidebarSetting,
    setBackgroundSettings,
    setLocationSettings,
    setShowCalendarPrompt,
    setSidebarOpen,
    updateSettings,
    resetDefaultSettings,
  };
};
