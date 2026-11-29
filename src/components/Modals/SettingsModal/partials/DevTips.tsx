import { useQueryClient } from "@tanstack/react-query";
import { storage } from "webextension-polyfill";

import { tips } from "@/src/components/UpdateNotification/tips";
import { useNotificationStore } from "@/src/hooks/stores/useNotificationStore";
import { completeTip, useCompletedTips } from "@/src/services/tips/completeTip";

import SettingRow from "./SettingRow";
import Button, { buttonVariants } from "../../../ui/Button";
import { SettingEntry } from "../settingsRegistry";

const SmallButton = (props: { label: string; onClick: () => void }) => (
  <Button
    {...props}
    variant={buttonVariants.secondary}
    className="px-3 py-1.5 text-sm whitespace-nowrap"
  />
);

const allIds = tips.map(({ id }) => id);

/** Development only: the tools for tips, by the entry's id. */
const DevTips = ({ entry, query }: { entry: SettingEntry; query: string }) => {
  const queryClient = useQueryClient();
  const showingTip = useNotificationStore((state) => state.picked?.tipId);

  // Saved, then read again here: the overview and the next pick see it straight away.
  const save = async (values: Record<string, unknown>) => {
    await storage.local.set(values);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["notification"] }),
      queryClient.invalidateQueries({ queryKey: ["tips", "completed"] }),
    ]);
  };

  const showTip = async () => {
    await queryClient.invalidateQueries({ queryKey: ["notification"] });
    useNotificationStore.getState().pickAgain({ isTipForced: true });
  };

  const controls: Record<string, React.ReactNode> = {
    "dev.showTip": <SmallButton label="Show" onClick={showTip} />,
    "dev.completeTip": (
      <SmallButton
        label="Complete"
        onClick={() => showingTip && completeTip(showingTip)}
      />
    ),
    "dev.tipProgress": (
      <span className="flex gap-2">
        <SmallButton
          label="Unlock all"
          onClick={() => void save({ tipsCompleted: allIds })}
        />
        <SmallButton
          label="Lock all"
          onClick={() => {
            // This tab's too, or what's done here would stay done.
            useCompletedTips.setState({ completed: [] });
            void save({ tipsCompleted: [] });
          }}
        />
      </span>
    ),
    "dev.tipsShown": (
      <span className="flex gap-2">
        <SmallButton
          label="All shown"
          onClick={() =>
            void save({
              tipsShown: Object.fromEntries(
                allIds.map((id) => [id, Date.now()]),
              ),
            })
          }
        />
        <SmallButton
          label="Forget"
          onClick={() => void save({ tipsShown: {} })}
        />
      </span>
    ),
  };

  return (
    <SettingRow
      settingId={entry.id}
      icon={entry.icon}
      title={entry.title}
      description={entry.description}
      query={query}
    >
      {controls[entry.id]}
    </SettingRow>
  );
};

export default DevTips;
