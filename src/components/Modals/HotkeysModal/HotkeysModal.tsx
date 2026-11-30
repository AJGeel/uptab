import { useEffect, useRef, useState } from "react";

import { useEggStore } from "@/src/hooks/stores/useEggStore";
import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import useKeyPress from "@/src/hooks/useKeyPress";
import { hotkeys } from "@/src/services/hotkeys/hotkeys";
import { completeTip } from "@/src/services/tips/completeTip";

import { pickAlreadyHereMessage } from "./alreadyHereMessages";
import ShortcutPalette from "./partials/ShortcutPalette";
import { Joke, Shortcut } from "./partials/shortcuts";
import Button from "../../ui/Button";
import Modal from "../../ui/Modal";

const HotkeysModal = () => {
  const activeModal = useModalStore((state) => state.activeModal);
  const setActiveModal = useModalStore((state) => state.setActiveModal);
  const openModal = useModalStore((state) => state.openModal);
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );
  const activeEgg = useEggStore((state) => state.activeEgg);
  const inputRef = useRef<HTMLInputElement>(null);
  const isOpen = activeModal === Modals.hotkey;
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState<number | undefined>(0);
  // Someone ran "These shortcuts" from here: a new message on every click.
  const [joke, setJoke] = useState<Joke | null>(null);
  /*
   * Each time it opens, it starts over: no search, the first one highlighted.
   * Coming back from a window it opened, it's as it was left.
   */
  const [wasOpen, setWasOpen] = useState(isOpen);
  const [isReturning, setIsReturning] = useState(false);

  if (wasOpen !== isOpen) {
    setWasOpen(isOpen);

    if (isOpen && !isReturning) {
      setQuery("");
      setActiveIndex(0);
    }

    if (isOpen) {
      setIsReturning(false);
    }
  }

  // Everything closed: whatever opens it next starts over.
  if (isReturning && activeModal === null) {
    setIsReturning(false);
  }

  // Back to normal a moment after the last click.
  useEffect(() => {
    if (!joke) {
      return;
    }

    const timeout = setTimeout(() => setJoke(null), 2000);

    return () => clearTimeout(timeout);
  }, [joke]);

  useKeyPress(hotkeys.questionMark, () => {
    if (!isOpen) {
      completeTip("hotkeys");
    }

    setActiveModal(isOpen ? null : Modals.hotkey);
  });

  /*
   * A window opens on top of the list, and closes back to it. Anything else
   * presses the key, so the shortcut does what it always does: the list stays
   * open, unless the shortcut only works on the page itself.
   */
  const run = (shortcut: Shortcut) => {
    const { opens } = shortcut;

    if (shortcut.isThisList) {
      setJoke((current) => ({
        message: pickAlreadyHereMessage(current?.message),
        count: (current?.count ?? 0) + 1,
      }));
      return;
    }

    if (opens) {
      setIsReturning(true);

      if ("section" in opens) {
        openSettingsSection(opens.section);
      } else {
        // An easter egg has the photo: its own window says so, as B does.
        openModal(
          opens.modal === Modals.backgrounds && activeEgg
            ? Modals.easterEgg
            : opens.modal,
        );
      }

      return;
    }

    const press = () =>
      window.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: shortcut.keys[0],
          metaKey: shortcut.withModifier,
          ctrlKey: shortcut.withModifier,
          shiftKey: shortcut.withShift,
        }),
      );

    if (shortcut.closesList) {
      setActiveModal(null);
      requestAnimationFrame(press);
    } else {
      press();
    }
  };

  return (
    <Modal
      isVisible={isOpen}
      onClose={() => setActiveModal(null)}
      title="Keyboard Shortcuts"
      subtitle="Speed up your UpTab game with hotkeys. So much time for activities."
      className="max-w-lg"
      initialFocus={inputRef}
      // Esc clears the search first, and closes once it's empty.
      onEscape={() => {
        if (!query) {
          return false;
        }

        setQuery("");
        setActiveIndex(0);

        return true;
      }}
      footer={
        <div className="flex justify-end gap-2">
          <Button
            label="Time to go fast!"
            onClick={() => setActiveModal(null)}
          />
        </div>
      }
    >
      <ShortcutPalette
        query={query}
        onQueryChange={(value) => {
          setQuery(value);
          setActiveIndex(0);
        }}
        activeIndex={activeIndex}
        onActiveIndexChange={setActiveIndex}
        onRun={run}
        inputRef={inputRef}
        joke={joke}
      />
    </Modal>
  );
};

export default HotkeysModal;
