import { XIcon } from "@phosphor-icons/react";

import { cn } from "@/src/utils";

import Button, { buttonVariants } from "./Button";
import { notificationStyles } from "../UpdateNotification/UpdateNotification";

type Props = {
  title: string;
  onUndo?: () => void;
  onClose: () => void;
};

/** A toast, in the style of the update notification over the photo. */
const ToastCard = ({ title, onUndo, onClose }: Props) => (
  <div
    className={cn(
      "flex w-full items-center gap-3 rounded-2xl py-1.5 pr-1.5 pl-4 text-sm",
      notificationStyles.floating,
    )}
  >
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
