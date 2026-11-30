import { XIcon } from "@phosphor-icons/react";

import Button, { buttonVariants } from "./Button";

type Props = {
  title: string;
  onUndo?: () => void;
  onClose: () => void;
};

/**
 * A toast, in the style of the update notification over the photo. No
 * backdrop blur: Sonner animates the toast around it, which breaks the blur
 * (Firefox the most). Behind another toast, its contents fade out, or they'd
 * show through the one in front.
 */
const ToastCard = ({ title, onUndo, onClose }: Props) => (
  <div className="flex w-full items-center gap-3 rounded-2xl bg-surface/95 py-1.5 pr-1.5 pl-4 text-sm text-black shadow-lg transition-colors duration-150 *:transition-opacity *:duration-200 group-data-[expanded=false]/toast:group-data-[front=false]/toast:*:opacity-0 hover:bg-surface">
    <p className="grow">{title}</p>
    {onUndo && (
      <Button
        variant={buttonVariants.inline}
        label="Undo"
        className="shrink-0 whitespace-nowrap"
        onClick={onUndo}
      />
    )}
    <button
      aria-label="Close"
      className="shrink-0 rounded-xl p-2 duration-150 hover:bg-sky-800/10 hover:text-sky-800 dark:hover:bg-sky-500/25 dark:hover:text-sky-300"
      onClick={onClose}
    >
      <XIcon className="size-3.5" />
    </button>
  </div>
);

export default ToastCard;
