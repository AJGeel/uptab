import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { Shortlink as ShortlinkType } from "@/src/services/shortlinks/types";
import { cn } from "@/src/utils";

import Shortlink from "./Shortlink";

export const SIZE_TRANSITION = "width 250ms ease, height 250ms ease";

interface SortableShortlinkProps {
  item: ShortlinkType;
  isDragging: boolean;
  /** How many of the grid's six columns this item spans. */
  span: number;
}

const SortableShortlink = ({
  item,
  isDragging,
  span,
}: SortableShortlinkProps) => {
  const {
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isActive,
  } = useSortable({
    id: item.id,
    /*
     * The swap preview already shows where everything lands, so don't animate
     * items again from their old spot once the order is saved.
     */
    animateLayoutChanges: () => false,
    /*
     * Items resize while previewing a swap; re-measuring them then would feed
     * those sizes back into the preview.
     */
    resizeObserverConfig: { disabled: true },
  });

  return (
    // No dnd-kit `attributes`: they make this wrapper a second tab stop.
    <div
      ref={setNodeRef}
      data-shortlink-id={item.id}
      className={cn("flex", isActive && "opacity-30")}
      style={{
        gridColumn: `span ${span}`,
        transform: CSS.Translate.toString(transform),
        /*
         * Take on the size of the slot it's previewed in. Real width and height
         * instead of the strategy's scale, which would squash the text.
         */
        width: `${(transform?.scaleX ?? 1) * 100}%`,
        height: `${(transform?.scaleY ?? 1) * 100}%`,
        transition: transition && `${transition}, ${SIZE_TRANSITION}`,
      }}
      {...listeners}
    >
      <Shortlink item={item} isDragging={isDragging} />
    </div>
  );
};

export default SortableShortlink;
