import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const CREDIT_TEXT = "Made By Om Aman Srivastava";

interface RunwaySplashProps {
  onFinish: () => void;
}

/**
 * Top-down runway loading screen matching the user's reference:
 * - Slate tarmac (#2B364C), cream double-bar edge markings, yellow dashed centerline
 * - White/teal/coral top-down jet flying straight left-to-right
 * - Dual hot-air exhaust waves revealing bold "TRIP AI" on the runway
 * - Water-filled capsule typing "Made By Om Aman Srivastava"
 */
export const RunwaySplash: React.FC<RunwaySplashProps> = ({ onFinish }) => {
  const [typed, setTyped] = useState("");
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let idx = 0;
    const typeTimer = setInterval(() => {
      idx += 1;
      setTyped(CREDIT_TEXT.slice(0, idx));
      if (idx >= CREDIT_TEXT.length) {
        clearInterval(typeTimer);
      }
    }, 60);

    // Deliberate smooth hold (+1s) so the slower plane & full reveal are clearly visible
    const exitTimer = setTimeout(() => {
      setVisible(false);
    }, 5500);

    const doneTimer = setTimeout(() => {
      onFinish();
    }, 6150);

    return () => {
      clearInterval(typeTimer);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const handleSkip = () => {
    setVisible(false);
    setTimeout(onFinish, 450);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03, filter: "blur(6px)" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-[#1e2738] px-4 text-white"
        >
          {/* Skip control */}
          <button
            onClick={handleSkip}
            className="absolute right-5 top-5 z-30 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/85 transition hover:bg-white/20"
          >
            Skip →
          </button>

          {/* Full-width Top-Down Runway Stage */}
          <div className="relative w-full max-w-5xl overflow-hidden rounded-[2rem] border-y-[4px] border-[#F3EBC8] bg-[#2B364C] py-16 shadow-[0_24px_70px_rgba(0,0,0,0.5)] sm:py-20">
            {/* Top double-bar cream runway markings */}
            <div className="pointer-events-none absolute inset-x-0 top-3 flex justify-around px-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={`t-${i}`} className="flex flex-col gap-1.5">
                  <span className="h-2 w-14 rounded-sm bg-[#F3EBC8] sm:w-20" />
                  <span className="h-2 w-14 rounded-sm bg-[#F3EBC8] sm:w-20" />
                </div>
              ))}
            </div>

            {/* Bottom double-bar cream runway markings */}
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-around px-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={`b-${i}`} className="flex flex-col gap-1.5">
                  <span className="h-2 w-14 rounded-sm bg-[#F3EBC8] sm:w-20" />
                  <span className="h-2 w-14 rounded-sm bg-[#F3EBC8] sm:w-20" />
                </div>
              ))}
            </div>

            {/* Golden yellow dashed centerline */}
            <div className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 justify-around px-2">
              {Array.from({ length: 14 }).map((_, i) => (
                <span
                  key={`c-${i}`}
                  className="h-1.5 w-8 rounded-full bg-[#F4B83A] sm:w-12"
                />
              ))}
            </div>

            {/* Bold "TRIP AI" on the runway road, revealed in sync with plane exhaust */}
            <motion.div
              className="pointer-events-none relative z-10 flex items-center justify-center py-6"
              initial={{ clipPath: "inset(0 100% 0 0)" }}
              animate={{ clipPath: "inset(0 0% 0 0)" }}
              transition={{ duration: 3.4, delay: 0.35, ease: "linear" }}
            >
              <span className="select-none font-display text-6xl font-extrabold tracking-[0.2em] text-[#F3EBC8] drop-shadow-[0_4px_12px_rgba(0,0,0,0.45)] sm:text-8xl">
                TRIP AI
              </span>
            </motion.div>

            {/* Outer vertical-center wrapper so Framer x-transform never overwrites translateY */}
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center">
              <motion.div
                className="flex items-center"
                style={{ willChange: "transform" }}
                initial={{ x: "-320px" }}
                animate={{ x: "110vw" }}
                transition={{ duration: 4.1, delay: 0.1, ease: "linear" }}
              >
              {/* Dual animated hot-air jet exhaust wind waves */}
              <svg
                viewBox="0 0 110 80"
                className="mr-[-28px] h-20 w-28 overflow-visible sm:h-24 sm:w-32"
                fill="none"
              >
                <motion.path
                  d="M0 24 Q18 14 36 24 T72 24 T110 24"
                  stroke="#FDE68A"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  opacity="0.7"
                  animate={{
                    d: [
                      "M0 24 Q18 14 36 24 T72 24 T110 24",
                      "M0 24 Q18 34 36 24 T72 24 T110 24",
                      "M0 24 Q18 14 36 24 T72 24 T110 24",
                    ],
                  }}
                  transition={{ duration: 0.45, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.path
                  d="M0 56 Q18 46 36 56 T72 56 T110 56"
                  stroke="#FDE68A"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  opacity="0.7"
                  animate={{
                    d: [
                      "M0 56 Q18 66 36 56 T72 56 T110 56",
                      "M0 56 Q18 46 36 56 T72 56 T110 56",
                      "M0 56 Q18 66 36 56 T72 56 T110 56",
                    ],
                  }}
                  transition={{ duration: 0.45, repeat: Infinity, ease: "easeInOut" }}
                />
                <motion.path
                  d="M14 40 Q32 31 50 40 T86 40 T110 40"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.45"
                  animate={{ opacity: [0.25, 0.65, 0.25] }}
                  transition={{ duration: 0.55, repeat: Infinity }}
                />
              </svg>

              {/* Top-down plane SVG (white body, teal engines & stripes, coral tail & wingtips) */}
              <svg
                viewBox="0 0 220 180"
                className="h-32 w-40 drop-shadow-[0_14px_18px_rgba(0,0,0,0.42)] sm:h-40 sm:w-52"
                fill="none"
              >
                {/* Tail stabilizers (coral red) */}
                <path d="M40 86 L22 46 L38 46 L68 84 Z" fill="#F26649" />
                <path d="M40 94 L22 134 L38 134 L68 96 Z" fill="#F26649" />

                {/* Left & Right teal engines */}
                <rect x="108" y="47" width="26" height="14" rx="5" fill="#1CA29A" />
                <rect x="131" y="49" width="4" height="10" rx="1.5" fill="#E2E8F0" />
                <rect x="108" y="119" width="26" height="14" rx="5" fill="#1CA29A" />
                <rect x="131" y="121" width="4" height="10" rx="1.5" fill="#E2E8F0" />

                {/* Swept wings (white + coral tips) */}
                <path d="M98 78 L72 10 L90 10 L134 78 Z" fill="#F8FAFC" />
                <path d="M72 10 L78 10 L86 22 L76 22 Z" fill="#F26649" />
                <path d="M98 102 L72 170 L90 170 L134 102 Z" fill="#F8FAFC" />
                <path d="M72 170 L78 170 L86 158 L76 158 Z" fill="#F26649" />

                {/* Fuselage body */}
                <path
                  d="M28 90 C28 84 44 76 74 76 H156 C182 76 202 82 204 90 C202 98 182 104 156 104 H74 C44 104 28 96 28 90 Z"
                  fill="#FFFFFF"
                />

                {/* Vertical tail ridge */}
                <path d="M26 90 L70 86 L70 94 Z" fill="#F26649" />

                {/* Teal fuselage stripes */}
                <rect x="74" y="80" width="94" height="2.6" rx="1.3" fill="#1CA29A" />
                <rect x="74" y="97.4" width="94" height="2.6" rx="1.3" fill="#1CA29A" />

                {/* Cabin windows */}
                {Array.from({ length: 11 }).map((_, idx) => (
                  <React.Fragment key={idx}>
                    <circle cx={82 + idx * 8} cy={85} r="1.5" fill="#2B364C" />
                    <circle cx={82 + idx * 8} cy={95} r="1.5" fill="#2B364C" />
                  </React.Fragment>
                ))}

                {/* Cockpit windshield */}
                <path d="M174 83 L188 85 L186 89 L174 88 Z" fill="#1e293b" />
                <path d="M174 97 L188 95 L186 91 L174 92 Z" fill="#1e293b" />
              </svg>
              </motion.div>
            </div>
          </div>

          {/* Water-filled capsule with layered depth: back wave → text → translucent front wave */}
          <div className="relative mt-9 h-14 w-full max-w-md overflow-hidden rounded-full border border-white/30 bg-white/10 shadow-[0_12px_36px_rgba(0,0,0,0.35)]">
            {/* Back water layer */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[62%] overflow-hidden">
              <svg
                viewBox="0 0 240 40"
                className="water-wave-track h-full w-[200%]"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 14 Q30 2 60 14 T120 14 T180 14 T240 14 V40 H0 Z"
                  fill="rgba(28, 162, 154, 0.58)"
                />
              </svg>
            </div>
            {/* Typed credit text sitting inside the water */}
            <div className="relative z-10 flex h-full items-center justify-center px-6">
              <span className="font-hand text-base tracking-wide text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] sm:text-lg">
                {typed}
                <motion.span
                  animate={{ opacity: [1, 0, 1] }}
                  transition={{ duration: 0.7, repeat: Infinity }}
                  className="ml-0.5 inline-block h-4 w-[2px] bg-[#FDE68A] align-middle"
                />
              </span>
            </div>
            {/* Translucent front water wave overlapping lower edge of text for true depth */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[40%] overflow-hidden">
              <svg
                viewBox="0 0 240 40"
                className="water-wave-track-slow h-full w-[200%]"
                preserveAspectRatio="none"
              >
                <path
                  d="M0 18 Q30 6 60 18 T120 18 T180 18 T240 18 V40 H0 Z"
                  fill="rgba(242, 102, 73, 0.28)"
                />
              </svg>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
