import { motion, useReducedMotion } from "motion/react";
import { useRef, useState } from "react";

import { toast } from "@/src/components/ui/toast";
import {
  completeTip,
  getCompletedTips,
  useCompletedTips,
} from "@/src/services/tips/completeTip";

import LogoFace from "./LogoFace";

/** This many clicks within the window, and it's had enough. */
const DIZZY_CLICKS = 8;
const DIZZY_WINDOW_MS = 3000;
/** How long it takes to find its feet again. */
const DIZZY_MS = 3000;

/** Says so the first time: a secret tip, found rather than told. */
const sayDizzy = async () => {
  const wasDone =
    useCompletedTips.getState().completed.includes("dizzyLogo") ||
    (await getCompletedTips()).includes("dizzyLogo");

  completeTip("dizzyLogo");
  toast(
    wasDone
      ? "Woah… UpTab needs a moment 😵‍💫"
      : "Secret tip unlocked! You made UpTab dizzy 😵‍💫",
  );
};

/** The logo in About: it spins when clicked, and too many spins make it dizzy. */
const SpinningLogo = () => {
  const [spins, setSpins] = useState(0);
  const [isDizzy, setIsDizzy] = useState(false);
  const clicksRef = useRef<number[]>([]);
  const shouldReduceMotion = useReducedMotion();

  const spin = () => {
    if (isDizzy) {
      return;
    }

    const now = Date.now();
    const clicks = [
      ...clicksRef.current.filter((at) => now - at < DIZZY_WINDOW_MS),
      now,
    ];

    clicksRef.current = clicks;
    setSpins((count) => count + 1);

    if (clicks.length >= DIZZY_CLICKS) {
      clicksRef.current = [];
      setIsDizzy(true);
      void sayDizzy();
      setTimeout(() => setIsDizzy(false), DIZZY_MS);
    }
  };

  return (
    <motion.div
      className="relative shrink-0"
      animate={
        isDizzy && !shouldReduceMotion
          ? { rotate: [0, -14, 12, -10, 8, -5, 3, 0], x: [0, -4, 4, -3, 3, 0] }
          : { rotate: 0, x: 0 }
      }
      transition={{ duration: 1.4, repeat: isDizzy ? 1 : 0 }}
    >
      {/* Click only, like the photo it replaced: no extra stop for the keyboard. */}
      <div
        className="size-16 cursor-pointer rounded-2xl shadow-lg duration-700 ease-out select-none active:scale-90 motion-reduce:transition-none"
        style={{ rotate: `${spins * 360}deg` }}
        onClick={spin}
      >
        <LogoFace isDizzy={isDizzy} className="size-full rounded-2xl" />
      </div>
    </motion.div>
  );
};

export default SpinningLogo;
