import { useModalStore } from "@/src/hooks/stores/useModalStore";
import { useOpenBookmarkSearch } from "@/src/hooks/useOpenBookmarkSearch";
import { hotkeyDescriptions } from "@/src/services/hotkeys/hotkeys";
import { Hotkeys } from "@/src/services/hotkeys/types";

import Button, { buttonVariants } from "../ui/Button";
import Kbd from "../ui/Kbd";

/** A key from the hotkeys list, as it's shown on this computer. */
export const Key = ({ hotkey }: { hotkey: Hotkeys }) => (
  <Kbd hint={false}>{hotkeyDescriptions[hotkey].keyDisplay}</Kbd>
);

/** A link in a tip, to where it's about. */
export const TipLink = ({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) => (
  <Button variant={buttonVariants.inline} label={label} onClick={onClick} />
);

/** To the bookmark search in the sidebar, out of any window it's in. */
export const SearchLink = ({ label }: { label: string }) => {
  const openBookmarkSearch = useOpenBookmarkSearch();

  return (
    <TipLink
      label={label}
      onClick={() => {
        useModalStore.getState().setActiveModal(null);
        openBookmarkSearch();
      }}
    />
  );
};
