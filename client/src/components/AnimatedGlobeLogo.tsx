import React from "react";
import { motion } from "framer-motion";

interface AnimatedGlobeLogoProps {
  size?: number;
  showWordmark?: boolean;
  className?: string;
}

/**
 * 3D revolving globe paired with an airplane flying on a straight horizontal path
 * whose exhaust heat-wave trail reveals the "Trip AI" wordmark.
 */
export const AnimatedGlobeLogo: React.FC<AnimatedGlobeLogoProps> = ({
  size = 38,
  showWordmark = false,
  className = "",
}) => {
  return (
    <div className={`inline-flex shrink-0 items-center gap-2.5 ${className}`}>
      {/* 3D Revolving Globe */}
      <div
        className="relative inline-flex shrink-0 items-center justify-center"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <span
          className="absolute inset-0 rounded-full opacity-45 blur-md"
          style={{
            background:
              "radial-gradient(circle, rgba(245,166,35,0.5) 0%, rgba(47,164,171,0.35) 65%, transparent 100%)",
          }}
        />
        <div
          className="relative h-full w-full overflow-hidden rounded-full"
          style={{
            background:
              "radial-gradient(circle at 30% 26%, #38b8bf 0%, #0e4d52 62%, #052225 100%)",
            boxShadow:
              "inset -4px -5px 10px rgba(0,0,0,0.45), inset 3px 3px 7px rgba(255,255,255,0.3), 0 4px 14px rgba(0,0,0,0.3)",
          }}
        >
          <svg
            viewBox="0 0 120 40"
            className="globe-land-track absolute inset-0 h-full w-[200%]"
            preserveAspectRatio="none"
          >
            <path
              d="M8,14 C14,8 22,10 25,16 C27,21 20,25 14,23 C9,21 5,18 8,14 Z"
              fill="#78C81E"
              opacity="0.78"
            />
            <path
              d="M34,20 C40,16 48,17 50,24 C52,29 44,33 38,30 C33,28 31,23 34,20 Z"
              fill="#78C81E"
              opacity="0.68"
            />
            <path
              d="M16,28 C20,26 24,29 22,33 C19,36 14,33 16,28 Z"
              fill="#F5A623"
              opacity="0.6"
            />
            <path
              d="M68,14 C74,8 82,10 85,16 C87,21 80,25 74,23 C69,21 65,18 68,14 Z"
              fill="#78C81E"
              opacity="0.78"
            />
            <path
              d="M94,20 C100,16 108,17 110,24 C112,29 104,33 98,30 C93,28 91,23 94,20 Z"
              fill="#78C81E"
              opacity="0.68"
            />
            <path
              d="M76,28 C80,26 84,29 82,33 C79,36 74,33 76,28 Z"
              fill="#F5A623"
              opacity="0.6"
            />
            <line x1="15" y1="0" x2="15" y2="40" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
            <line x1="30" y1="0" x2="30" y2="40" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
            <line x1="45" y1="0" x2="45" y2="40" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
            <line x1="60" y1="0" x2="60" y2="40" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
            <line x1="75" y1="0" x2="75" y2="40" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
            <line x1="90" y1="0" x2="90" y2="40" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
            <line x1="105" y1="0" x2="105" y2="40" stroke="rgba(255,255,255,0.22)" strokeWidth="0.8" />
          </svg>
          <div
            className="pointer-events-none absolute inset-0 rounded-full"
            style={{
              background:
                "radial-gradient(circle at 28% 24%, rgba(255,255,255,0.45) 0%, transparent 48%)",
            }}
          />
        </div>
      </div>

      {/* Straight-flying plane + heat-wave trail revealing "Trip AI" */}
      {showWordmark && (
        <div className="relative flex h-9 w-[108px] items-center overflow-hidden">
          {/* Revealed wordmark */}
          <motion.span
            className="whitespace-nowrap font-display text-[26px] leading-none tracking-wide text-white"
            initial={{ clipPath: "inset(0 100% 0 0)" }}
            animate={{
              clipPath: [
                "inset(0 100% 0 0)",
                "inset(0 0% 0 0)",
                "inset(0 0% 0 0)",
                "inset(0 100% 0 0)",
              ],
            }}
            transition={{
              duration: 5.2,
              times: [0, 0.42, 0.88, 1],
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            Trip AI
          </motion.span>

          {/* Straight plane + animated hot-air wave exhaust trail */}
          <motion.div
            className="pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center"
            initial={{ x: -34, opacity: 0 }}
            animate={{
              x: [-34, 92, 118],
              opacity: [0, 1, 0],
            }}
            transition={{
              duration: 5.2,
              times: [0, 0.42, 0.55],
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {/* Undulating animated hot-air waves trailing behind the plane */}
            <svg
              viewBox="0 0 60 18"
              className="mr-[-3px] h-4 w-14 overflow-visible"
              fill="none"
            >
              <motion.path
                d="M0 9 Q7.5 2 15 9 T30 9 T45 9 T60 9"
                stroke="#FDE68A"
                strokeWidth="2.1"
                strokeLinecap="round"
                animate={{
                  d: [
                    "M0 9 Q7.5 2 15 9 T30 9 T45 9 T60 9",
                    "M0 9 Q7.5 16 15 9 T30 9 T45 9 T60 9",
                    "M0 9 Q7.5 2 15 9 T30 9 T45 9 T60 9",
                  ],
                  opacity: [0.95, 0.65, 0.95],
                }}
                transition={{
                  duration: 0.7,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <motion.path
                d="M4 12 Q11 6 18 12 T32 12 T46 11 T60 9.5"
                stroke="#FFFFFF"
                strokeWidth="1.25"
                strokeLinecap="round"
                animate={{
                  d: [
                    "M4 12 Q11 6 18 12 T32 12 T46 11 T60 9.5",
                    "M4 6 Q11 12 18 6 T32 6 T46 7 T60 8.5",
                    "M4 12 Q11 6 18 12 T32 12 T46 11 T60 9.5",
                  ],
                  opacity: [0.7, 0.35, 0.7],
                }}
                transition={{
                  duration: 0.55,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
              <motion.path
                d="M10 6 Q18 12 26 6 T42 6 T60 8.5"
                stroke="#F5A623"
                strokeWidth="1.1"
                strokeLinecap="round"
                animate={{
                  d: [
                    "M10 6 Q18 12 26 6 T42 6 T60 8.5",
                    "M10 12 Q18 6 26 12 T42 12 T60 9.5",
                    "M10 6 Q18 12 26 6 T42 6 T60 8.5",
                  ],
                  opacity: [0.75, 0.3, 0.75],
                }}
                transition={{
                  duration: 0.62,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            </svg>
            {/* Straight right-facing plane */}
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 rotate-90 text-white drop-shadow-[0_0_8px_rgba(245,166,35,0.9)]"
              fill="currentColor"
            >
              <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
            </svg>
          </motion.div>

          {/* Subtle ambient shimmer underline */}
          <motion.span
            className="pointer-events-none absolute bottom-1 left-0 h-[1.5px] w-full origin-left rounded-full bg-gradient-to-r from-[#F5A623]/70 via-white/60 to-transparent"
            animate={{ scaleX: [0, 1, 1, 0], opacity: [0, 0.75, 0.4, 0] }}
            transition={{
              duration: 5.2,
              times: [0, 0.42, 0.86, 1],
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>
      )}
    </div>
  );
};
