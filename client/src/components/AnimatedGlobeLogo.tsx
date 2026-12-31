import React from "react";
import { motion } from "framer-motion";

interface AnimatedGlobeLogoProps {
  size?: number;
  className?: string;
}

export const AnimatedGlobeLogo: React.FC<AnimatedGlobeLogoProps> = ({
  size = 40,
  className = "",
}) => {
  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Ambient subtle halo */}
      <span
        className="absolute inset-0 rounded-full opacity-40 blur-md"
        style={{
          background:
            "radial-gradient(circle, rgba(245,166,35,0.55) 0%, rgba(14,77,82,0.15) 70%, transparent 100%)",
        }}
      />

      {/* 3D Globe Sphere */}
      <div
        className="relative overflow-hidden rounded-full shadow-md"
        style={{
          width: size * 0.78,
          height: size * 0.78,
          background:
            "radial-gradient(circle at 32% 28%, #2fa4ab 0%, #0e4d52 62%, #062528 100%)",
          boxShadow:
            "inset -4px -5px 10px rgba(0,0,0,0.45), inset 3px 3px 7px rgba(255,255,255,0.28), 0 4px 12px rgba(14,77,82,0.35)",
        }}
      >
        {/* Scrolling meridian + continent silhouettes */}
        <svg
          viewBox="0 0 120 40"
          className="globe-land-track absolute inset-0 h-full w-[200%]"
          preserveAspectRatio="none"
        >
          {/* Continents copy 1 */}
          <path
            d="M8,14 C14,8 22,10 25,16 C27,21 20,25 14,23 C9,21 5,18 8,14 Z"
            fill="#78C81E"
            opacity="0.72"
          />
          <path
            d="M34,20 C40,16 48,17 50,24 C52,29 44,33 38,30 C33,28 31,23 34,20 Z"
            fill="#78C81E"
            opacity="0.65"
          />
          <path
            d="M16,28 C20,26 24,29 22,33 C19,36 14,33 16,28 Z"
            fill="#F5A623"
            opacity="0.55"
          />
          {/* Continents copy 2 (seamless loop) */}
          <path
            d="M68,14 C74,8 82,10 85,16 C87,21 80,25 74,23 C69,21 65,18 68,14 Z"
            fill="#78C81E"
            opacity="0.72"
          />
          <path
            d="M94,20 C100,16 108,17 110,24 C112,29 104,33 98,30 C93,28 91,23 94,20 Z"
            fill="#78C81E"
            opacity="0.65"
          />
          <path
            d="M76,28 C80,26 84,29 82,33 C79,36 74,33 76,28 Z"
            fill="#F5A623"
            opacity="0.55"
          />
          {/* Meridians */}
          <line x1="15" y1="0" x2="15" y2="40" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
          <line x1="30" y1="0" x2="30" y2="40" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
          <line x1="45" y1="0" x2="45" y2="40" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
          <line x1="60" y1="0" x2="60" y2="40" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
          <line x1="75" y1="0" x2="75" y2="40" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
          <line x1="90" y1="0" x2="90" y2="40" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
          <line x1="105" y1="0" x2="105" y2="40" stroke="rgba(255,255,255,0.2)" strokeWidth="0.8" />
        </svg>

        {/* Glossy spherical highlight */}
        <div
          className="pointer-events-none absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 28% 24%, rgba(255,255,255,0.42) 0%, transparent 45%)",
          }}
        />
      </div>

      {/* Dotted orbital flight path + animated plane */}
      <svg
        viewBox="0 0 60 60"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <ellipse
          cx="30"
          cy="30"
          rx="27"
          ry="11"
          fill="none"
          stroke="#F5A623"
          strokeWidth="1.5"
          strokeDasharray="3 3"
          transform="rotate(-24 30 30)"
          opacity="0.92"
        />
      </svg>

      {/* Orbiting miniature airplane */}
      <motion.div
        className="pointer-events-none absolute inset-0"
        style={{ transform: "rotate(-24deg)" }}
        animate={{ rotate: [0, 360] }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
      >
        <svg
          viewBox="0 0 24 24"
          className="absolute -top-0.5 left-1/2 h-3.5 w-3.5 -translate-x-1/2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)]"
          fill="#FFFFFF"
        >
          <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z" />
        </svg>
      </motion.div>
    </div>
  );
};
