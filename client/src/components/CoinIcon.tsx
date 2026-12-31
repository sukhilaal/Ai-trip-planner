import React from "react";

interface CoinIconProps {
  className?: string;
}

/**
 * Minimal geometric Trip Coin mark used consistently in the navbar credit
 * balance, wallet summary, dashboard, and payment cards.
 */
export const CoinIcon: React.FC<CoinIconProps> = ({ className = "h-4 w-4" }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.75" />
    <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1.25" opacity="0.55" />
    <path
      d="M12 8.2V15.8M9.5 12H14.5"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);
