import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";

/** A spiral eye around its centre, a few turns out from the middle. */
const spiral = (cx: number, cy: number) =>
  Array.from({ length: 61 }, (_, index) => {
    const turn = (index / 60) * Math.PI * 5;
    const radius = 1.5 + turn;

    return `${index ? "L" : "M"}${(cx + radius * Math.cos(turn)).toFixed(1)} ${(
      cy +
      radius * Math.sin(turn)
    ).toFixed(1)}`;
  }).join("");

const EYES = [
  { x: 42.5, y: 52 },
  { x: 85.5, y: 52 },
];

type Props = {
  isDizzy: boolean;
  className?: string;
};

/**
 * The UpTab logo, drawn like icon-128.png so its face can change: the happy
 * eyes and smile, or spiralling eyes and a wobbly mouth when it's dizzy.
 */
const LogoFace = ({ isDizzy, className }: Props) => {
  const gradientId = useId();
  const shouldReduceMotion = useReducedMotion();

  return (
    <svg viewBox="0 0 128 128" aria-hidden className={className}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#24b0fe" />
          <stop offset="1" stopColor="#1089cb" />
        </linearGradient>
      </defs>
      <rect width="128" height="128" rx="28" fill={`url(#${gradientId})`} />

      <g
        fill="none"
        stroke="white"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {isDizzy ? (
          <>
            {EYES.map(({ x, y }) => (
              <motion.path
                key={x}
                d={spiral(x, y)}
                strokeWidth="4.5"
                style={{ transformBox: "fill-box", transformOrigin: "center" }}
                animate={shouldReduceMotion ? undefined : { rotate: 360 }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
              />
            ))}
            <path d="M46 82q4.5-6 9 0t9 0 9 0 9 0" strokeWidth="7" />
          </>
        ) : (
          <>
            <path d="M30 59 42.5 44.5 55 59" strokeWidth="13" />
            <path d="M73 59 85.5 44.5 98 59" strokeWidth="13" />
            <path d="M49 77q15 13 30 0" strokeWidth="12" />
          </>
        )}
      </g>
    </svg>
  );
};

export default LogoFace;
