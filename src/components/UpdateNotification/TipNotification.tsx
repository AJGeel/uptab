import { TrophyIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

import { useModalStore } from "@/src/hooks/stores/useModalStore";
import { useSettings } from "@/src/hooks/useSettings";
import { useCompletedTips } from "@/src/services/tips/completeTip";

import NotificationCard from "./NotificationCard";
import { Tip } from "./tips";

/** How long the celebration shows before the tip goes. */
const CELEBRATION_MS = 6000;

type Props = {
  tip: Tip;
  onHide: () => void;
};

/**
 * Now and then, something UpTab can do. Closing it hides it in this tab only.
 * Done, it celebrates over its own box, so the stack doesn't shift, and goes.
 */
const TipNotification = ({ tip, onHide }: Props) => {
  const isDone = useCompletedTips(({ completed }) =>
    completed.includes(tip.id),
  );
  const shouldReduceMotion = useReducedMotion();
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );
  // "I don't like fun" skips the confetti too.
  const isFunOff = !!useSettings().data?.appearance.disableFun;
  const celebrationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isDone) {
      return;
    }

    const box = celebrationRef.current?.getBoundingClientRect();

    if (box && !shouldReduceMotion && !isFunOff) {
      void import("@/src/services/easterEggs/effects/confetti").then(
        ({ burstConfetti }) =>
          burstConfetti(box.left + box.width / 2, box.top + box.height / 2),
      );
    }

    const timeout = setTimeout(onHide, CELEBRATION_MS);

    return () => clearTimeout(timeout);
  }, [isDone, shouldReduceMotion, isFunOff, onHide]);

  return (
    <NotificationCard setting="sidebar.showTips" onHide={onHide}>
      <p className="grow py-2">
        <span className="font-semibold">Tip:</span> {tip.content}
      </p>
      {/* A level down: the card fades its children's opacity itself, which would fight this. */}
      <div className="pointer-events-none absolute inset-0">
        <AnimatePresence>
          {isDone && (
            <motion.div
              ref={celebrationRef}
              role="status"
              className="flex size-full items-center gap-3 rounded-2xl bg-sky-500 px-4 text-white"
              initial={
                shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }
              }
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
            >
              <motion.span
                initial={shouldReduceMotion ? false : { scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 10,
                  delay: 0.1,
                }}
              >
                <TrophyIcon weight="fill" className="size-7" />
              </motion.span>
              <p className="leading-tight">
                <span className="block font-semibold">Tip completed!</span>
                <span className="text-sm">
                  You won&apos;t see this one again.
                </span>
              </p>
              {/* The only part that takes clicks: the rest lets them through to the card. */}
              <button
                className="pointer-events-auto ml-auto shrink-0 rounded-lg px-2 py-1 text-sm font-medium whitespace-nowrap underline underline-offset-2 duration-150 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-hidden"
                onClick={() => openSettingsSection("tips")}
              >
                See all tips
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </NotificationCard>
  );
};

export default TipNotification;
