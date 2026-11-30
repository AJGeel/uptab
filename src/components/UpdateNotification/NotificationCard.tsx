import { XIcon } from "@phosphor-icons/react";
import { ReactNode } from "react";

type Props = {
  children: ReactNode;
  onHide: () => void;
  /** For the settings search to point at it. */
  setting?: string;
};

/** For the card's main button or link. */
export const notificationActionStyles =
  "flex grow items-center gap-2 rounded-xl py-2 text-left ring-sky-500 focus-visible:ring-2 focus-visible:outline-hidden";

/**
 * A notification in the top right corner, styled like a toast: no backdrop
 * blur, which Sonner's animation breaks. Behind another one, its contents
 * fade out, or they'd show through the one in front.
 */
const NotificationCard = ({ children, onHide, setting }: Props) => (
  <div
    data-setting={setting}
    className="relative flex w-full items-center gap-2 rounded-2xl bg-surface/95 p-2 pl-4 text-black shadow-lg transition-colors duration-150 *:transition-opacity *:duration-200 group-data-[expanded=false]/toast:group-data-[front=false]/toast:*:opacity-0 hover:bg-surface"
  >
    {children}
    <button
      aria-label="Close"
      className="shrink-0 rounded-xl p-2 duration-150 hover:bg-sky-800/10 hover:text-sky-800 dark:hover:bg-sky-500/25 dark:hover:text-sky-300"
      onClick={onHide}
    >
      <XIcon className="size-4" />
    </button>
  </div>
);

export default NotificationCard;
