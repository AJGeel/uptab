import {
  ClientRect,
  CollisionDetection,
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  UniqueIdentifier,
  closestCenter,
  pointerWithin,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arraySwap,
  rectSwappingStrategy,
} from "@dnd-kit/sortable";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CSSProperties, useRef, useState } from "react";

import {
  SHORTLINK_QUERY_KEY,
  useShortlinks,
} from "@/src/hooks/queries/useShortlinks";
import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import { useShortlinkStore } from "@/src/hooks/stores/useShortlinkStore";
import { useSettings } from "@/src/hooks/useSettings";
import { useShortlinkToast } from "@/src/hooks/useShortlinkToast";
import { reorderShortlinks } from "@/src/services/shortlinks/reorderShortlinks";
import { withSwapped } from "@/src/services/shortlinks/restoreShortlinks";
import { Shortlink as ShortlinkType } from "@/src/services/shortlinks/types";
import { completeTip } from "@/src/services/tips/completeTip";
import { cn } from "@/src/utils";

import EmptyState from "./partials/EmptyState";
import Shortlink from "./partials/Shortlink";
import ShortlinksContextMenu from "./partials/ShortlinksContextMenu";
import SortableShortlink, {
  SIZE_TRANSITION,
} from "./partials/SortableShortlink";
import Button, { buttonVariants } from "../ui/Button";

/*
 * Target the slot under the pointer: the dragged copy changes size, so its
 * centre isn't a steady target. Fall back to the nearest slot in the gaps.
 */
const pointerFirst: CollisionDetection = (args) => {
  const hits = pointerWithin(args);
  return hits.length > 0 ? hits : closestCenter(args);
};

const Shortlinks = () => {
  const queryClient = useQueryClient();

  const { isPending, isError, data } = useShortlinks();
  const { data: settings } = useSettings();
  const reorderMutation = useMutation({ mutationFn: reorderShortlinks });
  const shortlinkToast = useShortlinkToast();

  const setActiveModal = useModalStore((state) => state.setActiveModal);
  const setSelectedShortlink = useShortlinkStore((state) => state.setSelected);

  const [isDragging, setIsDragging] = useState(false);
  const [activeId, setActiveId] = useState<UniqueIdentifier | null>(null);
  const [overlayStyle, setOverlayStyle] = useState<CSSProperties>();
  const grabbedRectRef = useRef<ClientRect>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

  const handleDragStart = ({ active }: DragStartEvent) => {
    setIsDragging(true);
    setActiveId(active.id);
    setOverlayStyle(undefined);
    grabbedRectRef.current = null;
  };

  /*
   * Resize the dragged copy to the slot it's over. Shift it so the pointer
   * stays at the same relative spot, or shrinking a wide item leaves the
   * pointer outside it.
   */
  const handleDragOver = ({ active, over, activatorEvent }: DragOverEvent) => {
    // Keep the first rect: dnd-kit re-measures it as the placeholder resizes.
    grabbedRectRef.current ??= active.rect.current.initial;
    const rect = grabbedRectRef.current;
    if (!over || !rect || !(activatorEvent instanceof PointerEvent)) {
      return;
    }

    const { left, width } = rect;
    const ratio = (activatorEvent.clientX - left) / width;
    setOverlayStyle({
      width: over.rect.width,
      height: over.rect.height,
      left: left + (width - over.rect.width) * ratio,
      transition: `${SIZE_TRANSITION}, left 250ms ease`,
    });
  };

  const handleDragEnd = async ({ active, over }: DragEndEvent) => {
    setActiveId(null);
    setTimeout(() => {
      setIsDragging(false);
    }, 1);

    if (!data) {
      return;
    }

    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = data.findIndex((item) => item.id === active.id);
    const newIndex = data.findIndex((item) => item.id === over.id);

    const updatedItems = arraySwap(data, oldIndex, newIndex);

    queryClient.setQueryData<ShortlinkType[]>(
      SHORTLINK_QUERY_KEY,
      updatedItems,
    );

    await reorderMutation.mutateAsync(updatedItems);
    completeTip("dragShortlinks");

    const [a, b] = [String(active.id), String(over.id)];
    shortlinkToast("Links swapped", (list) => withSwapped(list, a, b));
  };

  if (isPending) {
    return;
  }

  if (isError) {
    return <p>Couldn&apos;t load your shortlinks.</p>;
  }

  /*
   * The grid has six columns so a short last row can share its width evenly:
   * two items in a row of three take half each, one takes the full row.
   */
  const columns = settings?.sidebar.shortlinkColumns ?? 2;
  const lastRowCount = data.length % columns;
  const spanAt = (index: number) =>
    lastRowCount > 0 && index >= data.length - lastRowCount
      ? 6 / lastRowCount
      : 6 / columns;

  const activeItem = data.find((item) => item.id === activeId);

  return (
    <ShortlinksContextMenu
      shortlinks={data}
      data-setting="sidebar.showShortlinks sidebar.shortlinkColumns"
      className="mt-10 first:mt-0"
    >
      {data.length === 0 ? (
        <EmptyState />
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={pointerFirst}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={() => {
            setActiveId(null);
            setIsDragging(false);
          }}
        >
          <SortableContext
            items={data.map((item) => item.id)}
            strategy={rectSwappingStrategy}
          >
            <div
              className={cn(
                "-m-2 grid grid-cols-6 gap-2 rounded-2xl border border-dashed border-transparent p-2 transition-colors duration-250",
                isDragging && "border-gray-200 bg-gray-100",
              )}
            >
              {data.map((item, index) => (
                <SortableShortlink
                  key={item.id}
                  item={item}
                  isDragging={isDragging}
                  span={spanAt(index)}
                />
              ))}
            </div>
            <DragOverlay style={overlayStyle}>
              {activeItem && (
                <div className="flex h-full cursor-grabbing rounded-xl shadow-lg">
                  <Shortlink item={activeItem} isDragging />
                </div>
              )}
            </DragOverlay>
            <div className="col-span-2 mt-4">
              <Button
                className="leading-normal first:mt-0"
                variant={buttonVariants.inline}
                onClick={() => {
                  setSelectedShortlink(null);
                  setActiveModal(Modals.shortlink);
                }}
                label="Add a link"
              />
            </div>
          </SortableContext>
        </DndContext>
      )}
    </ShortlinksContextMenu>
  );
};

export default Shortlinks;
