import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const CREDIT_TEXT = "Made By Om Aman Srivastava";

interface RunwaySplashProps {
  onFinish: () => void;
}

/**
 * Full-screen 2D runway takeoff loading screen:
 * - Perspective tarmac runway with "THE TRIP AI" written on the road
 * - Plane accelerates down the runway, rotates nose-up, and takes off
 * - Water-filled capsule below with undulating waves + typing effect credit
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
    }, 65);

    const exitTimer = setTimeout(() => {
      setVisible(false);
    }, 3200);

    const doneTimer = setTimeout(() => {
      onFinish();
    }, 3750);

    return () => {
      clearInterval(typeTimer);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onFinish]);

  const handleSkip = () => {
    setVisible(false);
    setTimeout(onFinish, 350);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#062226] via-[#0E4D52] to-[#082d31] px-4 text-white"
        >
          {/* Ambient sky stars & warm horizon glow */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#F5A623]/25 via-[#0E4D52]/10 to-transparent blur-2xl" />
          <div className="pointer-events-none absolute right-16 top-16 h-40 w-40 rounded-full bg-[#F5A623]/20 blur-3xl" />

          {/* Skip button */}
          <button
            onClick={handleSkip}
            className="absolute right-5 top-5 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-medium text-white/85 backdrop-blur-md transition hover:bg-white/20"
          >
            Skip →
          </button>

          {/* 2D Runway Takeoff Stage */}
          <div className="relative flex w-full max-w-4xl flex-col items-center">
            <div className="relative h-64 w-full overflow-hidden rounded-[2.5rem] border border-white/20 bg-gradient-to-b from-[#0a363b] via-[#0d464b] to-[#111c20] shadow-[0_28px_80px_rgba(0,0,0,0.45)] sm:h-72">
              {/* Horizon clouds */}
              <div className="pointer-events-none absolute inset-x-0 top-10 flex justify-around opacity-20">
                <div className="h-6 w-28 rounded-full bg-white blur-sm" />
                <div className="h-8 w-36 rounded-full bg-white blur-sm" />
                <div className="h-5 w-24 rounded-full bg-white blur-sm" />
              </div>

              {/* Runway tarmac strip */}
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-[#1e293b] to-[#0f172a] border-t-2 border-white/20">
                {/* Runway top & bottom glowing edge lights */}
                <div className="absolute inset-x-4 top-2 flex justify-between">
                  {Array.from({ length: 12 }).map((_, i) => (
                    <motion.span
                      key={i}
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{
                        duration: 1.1,
                        delay: i * 0.08,
                        repeat: Infinity,
                      }}
                      className="h-1.5 w-3 rounded-full bg-[#FDE68A] shadow-[0_0_8px_#F5A623]"
                    />
                  ))}
                </div>

                {/* Scrolling dashed centerline */}
                <div className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden">
                  <motion.div
                    className="flex w-[200%] gap-8"
                    animate={{ x: ["0%", "-50%"] }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: "linear" }}
                  >
                    {Array.from({ length: 28 }).map((_, i) => (
                      <span
                        key={i}
                        className="h-[3px] w-10 shrink-0 rounded-full bg-white/40"
                      />
                    ))}
                  </motion.div>
                </div>

                {/* "THE TRIP AI" painted directly on the runway road */}
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="select-none font-display text-4xl tracking-[0.22em] text-white/30 sm:text-6xl">
                    THE TRIP AI
                  </span>
                </div>
              </div>

              {/* Animated Takeoff Airplane */}
              <motion.div
                className="pointer-events-none absolute bottom-[62px] left-0 z-20 flex items-center"
                initial={{ x: "-15%", y: 0, rotate: 0, scale: 0.95 }}
                animate={{
                  x: ["-10%", "38%", "68%", "112%"],
                  y: [0, 0, -48, -175],
                  rotate: [0, 0, -16, -26],
                  scale: [0.92, 1.0, 1.06, 0.85],
                }}
                transition={{
                  duration: 2.9,
                  times: [0, 0.42, 0.72, 1],
                  ease: [0.35, 0, 0.25, 1],
                }}
              >
                {/* Warm jet exhaust wave ribbon */}
                <svg viewBox="0 0 80 18" className="mr-[-8px] h-5 w-20" fill="none">
                  <motion.path
                    d="M0 9 Q10 2 20 9 T40 9 T60 9 T80 9"
                    stroke="#FDE68A"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    animate={{
                      d: [
                        "M0 9 Q10 2 20 9 T40 9 T60 9 T80 9",
                        "M0 9 Q10 16 20 9 T40 9 T60 9 T80 9",
                        "M0 9 Q10 2 20 9 T40 9 T60 9 T80 9",
                      ],
                    }}
                    transition={{ duration: 0.35, repeat: Infinity }}
                  />
                  <motion.path
                    d="M8 12 Q18 6 28 12 T48 12 T80 10"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                </svg>

                {/* Crisp side-view stylized airplane */}
                <svg
                  viewBox="0 0 120 44"
                  className="h-12 w-28 drop-shadow-[0_6px_14px_rgba(245,166,35,0.45)]"
                  fill="none"
                >
                  <path
                    d="M10 24 L30 18 L86 18 C100 18 112 22 115 26 C112 30 98 32 82 32 L28 32 L10 24 Z"
                    fill="#FFFFFF"
                  />
                  <path d="M18 22 L10 6 L22 6 L34 20 Z" fill="#F5A623" />
                  <path d="M46 22 L38 38 L52 38 L66 24 Z" fill="#cbd5e1" />
                  <path d="M52 24 L62 12 L74 12 L68 24 Z" fill="#e2e8f0" opacity="0.85" />
                  <ellipse cx="98" cy="24" rx="6" ry="3" fill="#0E4D52" />
                </svg>
              </motion.div>
            </div>

            {/* Water-filled capsule with typing effect: "Made By Om Aman Srivastava" */}
            <div className="relative mt-8 h-14 w-full max-w-md overflow-hidden rounded-full border border-white/30 bg-white/10 shadow-[0_12px_40px_rgba(0,0,0,0.3)] backdrop-blur-xl">
              {/* Animated water waves rising & undulating inside the capsule */}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] overflow-hidden">
                <svg
                  viewBox="0 0 240 40"
                  className="water-wave-track h-full w-[200%]"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0 14 Q30 2 60 14 T120 14 T180 14 T240 14 V40 H0 Z"
                    fill="rgba(47, 164, 171, 0.55)"
                  />
                </svg>
              </div>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] overflow-hidden">
                <svg
                  viewBox="0 0 240 40"
                  className="water-wave-track-slow h-full w-[200%]"
                  preserveAspectRatio="none"
                >
                  <path
                    d="M0 18 Q30 6 60 18 T120 18 T180 18 T240 18 V40 H0 Z"
                    fill="rgba(245, 166, 35, 0.35)"
                  />
                </svg>
              </div>

              {/* Typed credit text */}
              <div className="relative z-10 flex h-full items-center justify-center px-6">
                <span className="font-hand text-base tracking-wide text-white drop-shadow sm:text-lg">
                  {typed}
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 0.7, repeat: Infinity }}
                    className="ml-0.5 inline-block h-4 w-[2px] bg-[#FDE68A] align-middle"
                  />
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
