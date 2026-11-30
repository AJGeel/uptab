import { PencilSimpleIcon } from "@phosphor-icons/react";
import { useState } from "react";

import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import { useShortlinkStore } from "@/src/hooks/stores/useShortlinkStore";
import { Shortlink } from "@/src/services/shortlinks";
import { cn, safeHref } from "@/src/utils";

import Favicon from "../../ui/Favicon";
import IconButton from "../../ui/IconButton";
import Tooltip from "../../ui/Tooltip";

type Props = {
  item: Shortlink;
  isDragging: boolean;
};

const Shortlink = ({ item, isDragging }: Props) => {
  const [isHoveringSecondary, setIsHoveringSecondary] = useState(false);

  const setActiveModal = useModalStore((state) => state.setActiveModal);
  const setSelectedShortlink = useShortlinkStore((state) => state.setSelected);

  return (
    <Tooltip
      label="Tip: drag 'n drop to reorder links"
      disabled={isDragging || isHoveringSecondary}
    >
      <a
        href={isDragging ? undefined : safeHref(item.url)}
        className={cn(
          "group relative flex w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-xl border bg-surface px-2.5 py-2 shadow-xs ring-sky-500 duration-150 hover:ring-3 focus:ring-3 focus:outline-hidden",
          isDragging && "cursor-grabbing",
          isHoveringSecondary && "hover:ring-0",
        )}
      >
        <Favicon
          icon={item.icon}
          url={item.url}
          className="size-5 shrink-0 rounded-sm"
        />
        <div className="flex grow flex-col truncate">
          <h2 className="truncate text-[13px] leading-tight font-semibold">
            {item.title}
          </h2>
          <p className="truncate text-xs leading-tight text-gray-600">
            {item.subtitle}
          </p>
        </div>
        <IconButton
          tabIndex={-1}
          onMouseEnter={() => setIsHoveringSecondary(true)}
          onMouseLeave={() => setIsHoveringSecondary(false)}
          className={cn(
            "absolute top-1/2 right-1.5 -translate-y-1/2 scale-90 rounded-lg border-none p-1.5 opacity-0 shadow-md group-hover:scale-100 group-hover:opacity-100",
            isDragging && "invisible",
          )}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();

            if (isDragging) {
              return;
            }

            setSelectedShortlink(item);
            setActiveModal(Modals.shortlink);
          }}
        >
          <PencilSimpleIcon weight="fill" className="size-4 text-gray-600" />
        </IconButton>
      </a>
    </Tooltip>
  );
};

export default Shortlink;
