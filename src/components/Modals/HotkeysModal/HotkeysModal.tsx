import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import useKeyPress from "@/src/hooks/useKeyPress";
import { hotkeyDescriptions, hotkeys } from "@/src/services/hotkeys/hotkeys";

import Button from "../../ui/Button";
import Kbd from "../../ui/Kbd";
import Modal from "../../ui/Modal";

const HotkeysModal = () => {
  const activeModal = useModalStore((state) => state.activeModal);
  const setActiveModal = useModalStore((state) => state.setActiveModal);

  useKeyPress(hotkeys.questionMark, () => {
    setActiveModal(activeModal === Modals.hotkey ? null : Modals.hotkey);
  });

  return (
    <Modal
      isVisible={activeModal === Modals.hotkey}
      onClose={() => setActiveModal(null)}
      title="Keyboard Shortcuts"
      subtitle="Speed up your UpTab game with hotkeys. So much time for activities."
      footer={
        <div className="flex justify-end gap-2">
          <Button
            label="Time to go fast!"
            onClick={() => setActiveModal(null)}
          />
        </div>
      }
    >
      <div className="flex flex-col">
        {Object.entries(hotkeyDescriptions)
          // The developer tools only exist in dev builds.
          .filter(
            ([key]) =>
              key !== hotkeys.d || import.meta.env.VITE_IS_DEV === "true",
          )
          .map(([key, item]) => (
            <div
              key={key}
              className="mt-2 flex items-center justify-between border-t border-black/20 pt-2 first:mt-0 first:border-t-0"
            >
              <p className="text-gray-900">{item.description}</p>
              <Kbd size="sm">{item.keyDisplay}</Kbd>
            </div>
          ))}
      </div>
    </Modal>
  );
};

export default HotkeysModal;
